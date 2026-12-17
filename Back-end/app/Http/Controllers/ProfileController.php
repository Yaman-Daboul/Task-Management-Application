<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProfileRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    /** A user can access their own profile; an admin can access anyone's. */
    private function ensureSelfOrAdmin(int $userId): void
    {
        $current = Auth::user();

        abort_unless($current->id === $userId || $current->isAdmin(), 403, 'This action is unauthorized.');
    }

    /** Creates the authenticated user's profile (one profile per user). */
    public function store(StoreProfileRequest $request)
    {
        $user = Auth::user();

        if ($user->profile()->exists()) {
            return response()->json(['message' => 'Profile already exists. Update it instead.'], 409);
        }

        $validated = $request->validated();
        $validated['user_id'] = $user->id;
        $validated['image'] = $request->file('image')->store('Profiles', 'public');

        $profile = Profile::create($validated);

        return response()->json([
            'message' => 'Profile created successfully.',
            'profile' => $profile,
            'image' => $profile->image,
        ], 201);
    }

    /** {id} is the owner's user id. */
    public function show(int $id)
    {
        $this->ensureSelfOrAdmin($id);

        return response()->json(Profile::where('user_id', $id)->firstOrFail(), 200);
    }

    /** {id} is the owner's user id. Nullable fields (address, date_of_birth, bio) can be cleared with null. */
    public function update(UpdateProfileRequest $request, int $id)
    {
        $this->ensureSelfOrAdmin($id);

        $profile = Profile::where('user_id', $id)->first();

        if (! $profile) {
            return response()->json(['message' => 'This user has no profile yet.'], 404);
        }

        $profile->update($request->validated());

        return response()->json($profile->fresh(), 200);
    }

    /** Replaces the profile image of the authenticated user (multipart field: image). */
    public function updateImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:png,jpg,jpeg,gif|max:2048',
        ]);

        $profile = Auth::user()->profile;

        if (! $profile) {
            return response()->json(['message' => 'Create your profile first.'], 404);
        }

        $oldImage = $profile->image;
        $profile->update(['image' => $request->file('image')->store('Profiles', 'public')]);

        if ($oldImage) {
            Storage::disk('public')->delete($oldImage);
        }

        return response()->json([
            'message' => 'Profile image updated successfully.',
            'profile' => $profile->fresh(),
        ], 200);
    }
}
