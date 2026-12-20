<?php

namespace App\Http\Requests\Admin;

use App\Models\ServiceJob;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreServiceJobRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'customer' => ['required', 'array:first_name,last_name,tin,contact'],
            'customer.first_name' => ['required', 'string', 'max:100'],
            'customer.last_name' => ['required', 'string', 'max:100'],
            'customer.tin' => ['nullable', 'string', 'max:30'],
            'customer.contact' => ['nullable', 'string', 'max:100'],
            'service_type_id' => ['required', 'integer', 'exists:service_types,id'],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'priority' => ['required', Rule::in(ServiceJob::PRIORITIES)],
            'scheduled_at' => ['nullable', 'date'],
            'technician_ids' => ['nullable', 'array'],
            'technician_ids.*' => ['integer', 'distinct', 'exists:users,id'],
            'assignment_notes' => ['nullable', 'string', 'max:255'],
        ];
    }
}
