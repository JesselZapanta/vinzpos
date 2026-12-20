<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_invoice_id')->constrained('service_invoices')->cascadeOnDelete();
            $table->foreignId('service_job_item_id')->nullable()->constrained('service_job_items')->restrictOnDelete();
            $table->string('description', 150)->nullable();
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price', 12, 2);
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->timestamps();

            $table->unique(
                ['service_invoice_id', 'service_job_item_id'],
                'service_invoice_item_job_unique',
            );
            $table->index('service_job_item_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_invoice_items');
    }
};
