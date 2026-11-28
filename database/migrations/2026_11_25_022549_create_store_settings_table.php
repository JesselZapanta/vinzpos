<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('store_settings', function (Blueprint $table) {
            $table->id();
            $table->string('store_name', 150);
            $table->string('address_line1', 150)->nullable();
            $table->string('address_line2', 150)->nullable();
            $table->string('city', 100)->nullable();
            $table->string('province', 100)->nullable();
            $table->string('postal_code', 20)->nullable();
            $table->string('country', 100)->nullable()->default('Philippines');
            $table->string('phone', 30)->nullable();
            $table->string('email', 150)->nullable();
            $table->string('tin', 30)->nullable();
            $table->string('currency', 3)->default('PHP');
            $table->decimal('tax_rate', 5, 2)->default(12.00);
            $table->boolean('prices_include_tax')->default(true);
            $table->string('receipt_footer', 255)->nullable();
            $table->string('invoice_prefix', 10)->default('INV');
            $table->string('return_prefix', 10)->default('RET');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('store_settings');
    }
};
