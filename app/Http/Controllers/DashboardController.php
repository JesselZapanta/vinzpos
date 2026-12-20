<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index(): RedirectResponse
    {
        $roleSlug = Auth::user()?->role?->slug;

        if ($roleSlug === 'admin') {
            return redirect()->route('admin.dashboard');
        }

        if ($roleSlug === 'cashier') {
            return redirect()->route('cashier.dashboard');
        }

        if ($roleSlug === 'technician') {
            return redirect()->route('technician.dashboard');
        }

        abort(403, 'Unauthorized');
    }
}
