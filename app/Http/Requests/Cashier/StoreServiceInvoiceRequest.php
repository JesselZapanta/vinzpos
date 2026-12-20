<?php

namespace App\Http\Requests\Cashier;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreServiceInvoiceRequest extends FormRequest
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
            'service_job_id' => ['required', 'integer', 'exists:service_jobs,id'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'items' => ['nullable', 'array'],
            'items.*.service_job_item_id' => ['required', 'integer', 'distinct', 'exists:service_job_items,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
            'items.*.discount_amount' => ['nullable', 'numeric', 'min:0'],
            'fees' => ['nullable', 'array'],
            'fees.*.description' => ['required', 'string', 'max:150'],
            'fees.*.quantity' => ['required', 'integer', 'min:1'],
            'fees.*.unit_price' => ['required', 'numeric', 'min:0'],
            'fees.*.discount_amount' => ['nullable', 'numeric', 'min:0'],
        ];
    }
}
