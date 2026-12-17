<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    /**
     * Ownership is checked in ProfileController (self or admin).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * `user_id` is intentionally not accepted: the owner of a profile can never be changed.
     * Send null for address / date_of_birth / bio to clear them; phone is required in the database.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'phone' => 'sometimes|string|max:15',
            'address' => 'sometimes|nullable|string|max:100',
            'date_of_birth' => 'sometimes|nullable|date',
            'bio' => 'sometimes|nullable|string|max:1000',
        ];
    }
}
