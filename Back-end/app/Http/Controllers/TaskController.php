<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Models\Category;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TaskController extends Controller
{
    /**
     * Finds a task that belongs to the authenticated user.
     * Another user's task (or a missing id) both answer 404, so task ids of other users are not revealed.
     */
    private function ownedTask(int $id): Task
    {
        return Auth::user()->tasks()->findOrFail($id);
    }

    public function index()
    {
        $user = Auth::user();

        return response()->json([$user->tasks, $user], 200);
    }

    public function store(StoreTaskRequest $request)
    {
        $user = Auth::user();
        $validatedData = $request->validated();
        $validatedData['user_id'] = $user->id;
        $task = Task::create($validatedData);

        return response()->json(['task' => $task, 'user_id' => $user->id], 200);
    }

    public function update(UpdateTaskRequest $request, int $id)
    {
        $task = $this->ownedTask($id);
        $task->update($request->validated());

        return response()->json($task);
    }

    public function show(int $id)
    {
        return response()->json($this->ownedTask($id), 200);
    }

    public function destroy(int $id)
    {
        $this->ownedTask($id)->delete();

        return response()->json(['message' => 'Done'], 200);
    }

    public function getTaskUser(int $id)
    {
        return response()->json($this->ownedTask($id)->user);
    }

    public function addCategoriesToTask(Request $request, int $taskId)
    {
        $request->validate([
            'category_id' => 'required|integer|exists:categories,id',
        ]);

        $task = $this->ownedTask($taskId);
        // syncWithoutDetaching: attaching the same category twice is ignored instead of failing.
        $task->categories()->syncWithoutDetaching([$request->integer('category_id')]);

        return response()->json($task->load('categories'), 200);
    }

    public function removeCategoryFromTask(int $taskId, int $categoryId)
    {
        $this->ownedTask($taskId)->categories()->detach($categoryId);

        return response()->json(['message' => 'The category removed from the task successfully'], 200);
    }

    /** Tasks of a category, limited to the authenticated user's own tasks. */
    public function getCategoryTasks(int $categoryId)
    {
        $tasks = Category::findOrFail($categoryId)
            ->tasks()
            ->where('tasks.user_id', Auth::id())
            ->get();

        return response()->json($tasks, 200);
    }

    public function getTaskCategories(int $taskId)
    {
        return response()->json($this->ownedTask($taskId)->categories, 200);
    }

    /** Admin only (route middleware: checkUser). */
    public function getTasksAll()
    {
        return response()->json(Task::all(), 200);
    }

    public function getTasksOrdered(Request $request)
    {
        $direction = strtolower(trim($request->input('direction', 'desc')));

        // Only these two fixed values are ever interpolated into the SQL below.
        if (! in_array($direction, ['asc', 'desc'])) {
            $direction = 'desc';
        }

        $order = ($direction === 'asc')
            ? "'low', 'medium', 'high'"
            : "'high', 'medium', 'low'";

        $tasks = Auth::user()
            ->tasks()
            ->orderByRaw("FIELD(priority, $order)")
            ->get();

        return response()->json($tasks, 200);
    }

    public function addToFavorites(int $taskId)
    {
        $task = $this->ownedTask($taskId);
        Auth::user()->favorites()->syncWithoutDetaching([$task->id]);

        return response()->json(['message' => 'The task added to favorites successfully'], 200);
    }

    public function removeFromFavorites(int $taskId)
    {
        Auth::user()->favorites()->detach($taskId);

        return response()->json(['message' => 'The task removed from favorites successfully'], 200);
    }

    /** Always returns an array (empty when there are no favorites). */
    public function getFavoriteTasks()
    {
        return response()->json(Auth::user()->favorites()->get(), 200);
    }
}
