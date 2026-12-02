<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Rol;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Login único del portal (Grupo 7) con tokens de Laravel Sanctum.
 *
 *  - Login con email O username (pensado para adultos mayores sin correo).
 *  - Registro rápido "estilo Amazon" para clientes: se pide solo al enviar un pedido o comentar.
 */
class AuthController extends Controller
{
    /** POST /api/core/auth/login   { login, password } */
    public function login(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'login' => ['required', 'string', 'max:150'],
            'password' => ['required', 'string'],
        ]);

        $login = trim($datos['login']);
        $campo = filter_var($login, FILTER_VALIDATE_EMAIL) ? 'email' : 'username';

        $user = User::with('rol')->where($campo, $campo === 'email' ? Str::lower($login) : $login)->first();

        if (! $user || ! Hash::check($datos['password'], $user->password)) {
            throw ValidationException::withMessages([
                'login' => 'El usuario o la contraseña no son correctos.',
            ]);
        }

        if (! $user->activo) {
            throw ValidationException::withMessages([
                'login' => 'Tu cuenta está desactivada. Comunícate con el equipo RSU.',
            ]);
        }

        $user->forceFill(['ultimo_acceso' => now()])->save();
        $token = $user->createToken('portal-rsu', ['*'], now()->addDays(30))->plainTextToken;

        $request->setUserResolver(fn () => $user);
        Auditoria::registrar($request, 'auth.login', 'users', $user->id);

        return response()->json([
            'token' => $token,
            'user' => $this->perfil($user),
        ]);
    }

    /**
     * POST /api/core/auth/registro   { name, password, password_confirmation, email?, telefono?, username? }
     * Crea siempre un usuario con rol "cliente". Requiere email o teléfono.
     */
    public function registro(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:120'],
            'email' => ['nullable', 'email', 'max:150', 'required_without:telefono', Rule::unique('users', 'email')],
            'telefono' => ['nullable', 'regex:/^9\d{8}$/', 'required_without:email'],
            'username' => ['nullable', 'string', 'min:4', 'max:50', 'regex:/^[a-z0-9_.]+$/', Rule::unique('users', 'username')],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'telefono.regex' => 'Escribe tu celular de 9 dígitos, sin +51.',
            'email.required_without' => 'Escribe tu correo o tu número de celular.',
            'telefono.required_without' => 'Escribe tu correo o tu número de celular.',
        ]);

        $idRolCliente = Rol::where('codigo', 'cliente')->value('id_rol');

        $user = User::create([
            'id_rol' => $idRolCliente,
            'name' => $datos['name'],
            'username' => $datos['username'] ?? $this->generarUsername($datos['name']),
            'email' => isset($datos['email']) ? Str::lower($datos['email']) : null,
            'telefono' => $datos['telefono'] ?? null,
            'password' => $datos['password'], // el cast "hashed" la cifra con bcrypt
            'activo' => true,
            'ultimo_acceso' => now(),
        ]);
        $user->load('rol');

        $token = $user->createToken('portal-rsu', ['*'], now()->addDays(30))->plainTextToken;

        $request->setUserResolver(fn () => $user);
        Auditoria::registrar($request, 'auth.registro', 'users', $user->id);

        return response()->json([
            'token' => $token,
            'user' => $this->perfil($user),
        ], 201);
    }

    /** GET /api/core/auth/me */
    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->perfil($request->user()->load('rol'))]);
    }

    /** POST /api/core/auth/logout — revoca solo el token actual. */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Sesión cerrada.']);
    }

    /** Datos que el frontend necesita para el menú "Hola, {nombre}" y el control por rol. */
    private function perfil(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'rol' => $user->rolCodigo(),
            'bloques' => $user->hasRole('admin_modulo')
                ? $user->bloques()->orderBy('bloques.id_bloque')->get(['bloques.id_bloque', 'codigo', 'slug', 'nombre_comercial'])
                : [],
            'id_emprendedor' => $user->hasRole('emprendedor') ? $user->emprendedor?->id_emprendedor : null,
        ];
    }

    /** "María Quispe" → "maria.quispe" (+ número si ya existe). */
    private function generarUsername(string $nombre): string
    {
        $partes = array_slice(preg_split('/\s+/', trim($nombre)), 0, 2);
        $base = Str::of(implode('.', $partes))->ascii()->lower()->replaceMatches('/[^a-z0-9.]/', '')->limit(40, '')->value();
        $base = $base !== '' ? $base : 'cliente';

        $username = $base;
        while (User::where('username', $username)->exists()) {
            $username = $base . random_int(10, 9999);
        }

        return $username;
    }
}
