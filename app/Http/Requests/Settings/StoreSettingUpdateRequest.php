<?php

namespace App\Http\Requests\Settings;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreSettingUpdateRequest extends FormRequest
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
            'store_name' => ['required', 'string', 'max:150'],
            'address_line1' => ['nullable', 'string', 'max:150'],
            'address_line2' => ['nullable', 'string', 'max:150'],
            'city' => ['nullable', 'string', 'max:100'],
            'province' => ['nullable', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'country' => ['nullable', 'string', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'tin' => ['nullable', 'string', 'max:30'],
            'currency' => ['required', 'string', 'max:3'],
            'tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'prices_include_tax' => ['boolean'],
            'receipt_footer' => ['nullable', 'string', 'max:255'],
            'invoice_prefix' => ['required', 'string', 'max:10'],
            'return_prefix' => ['required', 'string', 'max:10'],
        ];
    }
}
