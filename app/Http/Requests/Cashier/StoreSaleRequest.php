<?php

namespace App\Http\Requests\Cashier;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSaleRequest extends FormRequest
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
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.product_id' => [
                'required',
                'integer',
                Rule::exists('products', 'id')->where('status', true),
            ],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10000'],
            'customer' => ['nullable', 'array:first_name,last_name,tin'],
            'customer.first_name' => ['nullable', 'string', 'max:100'],
            'customer.last_name' => ['nullable', 'string', 'max:100'],
            'customer.tin' => ['nullable', 'string', 'max:30'],
            'discount_total' => ['nullable', 'numeric', 'min:0'],
            'payment_method' => [
                'required',
                Rule::in(['cash', 'gcash', 'maya', 'card', 'bank_transfer']),
            ],
            'reference_number' => ['nullable', 'string', 'max:100'],
        ];
    }
}
