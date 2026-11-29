<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreUserRequest;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index()
    {
        return inertia('Admin/Users/Index');
    }

    public function getdata(Request $request)
    {
        $search = trim($request->input('search'));

        $roles = Role::orderBy('name')->get(['id', 'name']);

        $users = User::query()
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'users' => $users,
            'roles' => $roles,
        ]);
    }

    public function store(StoreUserRequest $request)
    {

        $user = User::create($request->validated());

        return response()->json([
            'message' => 'User created successfully',
            'user' => $user,
        ], 201);
    }

    public function update(string $id, UpdateUserRequest $request)
    {
        $user = User::findOrFail($id);

        $data = $request->validated();

        if (array_key_exists('password', $data) && blank($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $user,
        ]);
    }

    public function delete(string $id)
    {
        User::findOrFail($id)->delete();

        return response()->json([
            'message' => 'User deleted successfully',
        ]);
    }
}
