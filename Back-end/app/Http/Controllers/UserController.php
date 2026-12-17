<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Mail\WelcomeMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Throwable;

class UserController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        // A mail problem (e.g. empty SMTP settings) must not make the registration fail.
        try {
            Mail::to($user->email)->send(new WelcomeMail($user));
        } catch (Throwable $exception) {
            report($exception);
        }

        return response()->json([
            'message' => 'User Registered successfully',
            'user' => $user,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'invalid email or password'], 401);
        }

        $token = $user->createToken('auth_Token')->plainTextToken;

        return response()->json([
            'message' => 'Login successfully',
            'user' => $user,
            'token' => $token,
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logout successfully'], 200);
    }

    /** A user can read their own data; an admin can read anyone's. */
    private function ensureSelfOrAdmin(int $userId): void
    {
        $current = Auth::user();

        abort_unless($current->id === $userId || $current->isAdmin(), 403, 'This action is unauthorized.');
    }

    public function getProfileUser(int $id)
    {
        $this->ensureSelfOrAdmin($id);

        $profile = User::findOrFail($id)->profile;

        if (! $profile) {
            return response()->json(['message' => 'This user has no profile yet.'], 404);
        }

        return response()->json($profile, 200);
    }

    public function getUserTasks(int $id)
    {
        $this->ensureSelfOrAdmin($id);

        return response()->json(User::findOrFail($id)->tasks, 200);
    }

    public function getUser()
    {
        $userData = User::with('profile')->findOrFail(Auth::id());

        return new UserResource($userData);
    }

    /** Admin only (route middleware: checkUser). */
    public function getAllUsers()
    {
        return UserResource::collection(User::with('profile')->get());
    }
}
