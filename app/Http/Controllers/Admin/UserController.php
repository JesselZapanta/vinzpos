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
        $search = trim((string) $request->input('search', ''));
        $roleId = $request->integer('role_id') ?: null;
        $status = $request->input('status');

        $roles = Role::orderBy('name')->get([
            'id',
            'name',
            'slug',
            'description',
        ]);

        $users = User::query()
            ->with('role:id,name,slug')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('first_name', 'like', "%{$search}%")
                        ->orWhere('middle_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($roleId, fn ($query) => $query->where('role_id', $roleId))
            ->when(
                $status !== null && $status !== '',
                fn ($query) => $query->where(
                    'status',
                    filter_var($status, FILTER_VALIDATE_BOOLEAN),
                ),
            )
            ->orderBy('id', 'desc')
            ->paginate(10);

        $stats = [
            'total' => User::count(),
            'active' => User::where('status', true)->count(),
            'inactive' => User::where('status', false)->count(),
            'roles' => $roles->count(),
        ];

        return response()->json([
            'users' => $users,
            'roles' => $roles,
            'stats' => $stats,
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
