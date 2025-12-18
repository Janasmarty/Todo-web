import { useState, useEffect } from 'react';
import { Trash2, Plus, Edit2, Moon, Sun, Check } from 'lucide-react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

type Filter = 'all' | 'active' | 'completed';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [isDark, setIsDark] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('todos');
    if (saved) setTodos(JSON.parse(saved));

    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme === 'true') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Save todos
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', String(!isDark));
  };

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;

    const newTodo: Todo = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
    };
    setTodos([...todos, newTodo]);
    setInputValue('');
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = () => {
    if (editText.trim() === '') return;
    setTodos(todos.map(todo => 
      todo.id === editingId ? { ...todo, text: editText.trim() } : todo
    ));
    setEditingId(null);
    setEditText('');
  };

  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed));
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDark ? 'dark bg-gray-900' : 'bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500'}`}>
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-lg">
          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <h1 className="text-5xl font-extrabold text-white drop-shadow-lg">
              Todo Master
            </h1>
            <button
              onClick={toggleDarkMode}
              className="p-3 rounded-full bg-white/20 backdrop-blur text-white hover:bg-white/30 transition"
            >
              {isDark ? <Sun size={28} /> : <Moon size={28} />}
            </button>
          </div>

          {/* Main Card */}
          <div className="bg-white/80 dark:bg-gray-800/90 backdrop-blur-lg rounded-3xl shadow-2xl p-8">
            {/* Add Form */}
            <form onSubmit={addTodo} className="flex gap-3 mb-8">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="What needs to be done?"
                className="flex-1 px-6 py-4 rounded-2xl bg-gray-100 dark:bg-gray-700 text-lg focus:outline-none focus:ring-4 focus:ring-purple-400 transition"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-lg hover:shadow-xl transition transform hover:scale-105"
              >
                <Plus size={28} />
                Add
              </button>
            </form>

            {/* Todo List */}
            <ul className="space-y-3 mb-6">
              {filteredTodos.length === 0 ? (
                <p className="text-center py-12 text-gray-500 dark:text-gray-400 text-xl">
                  {filter === 'all' ? 'No todos yet! Add one to get started 🚀' : 'Nothing here...'}
                </p>
              ) : (
                filteredTodos.map((todo) => (
                  <li
                    key={todo.id}
                    className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-600 transition group"
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition ${
                        todo.completed 
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-transparent' 
                          : 'border-gray-300 dark:border-gray-500'
                      }`}
                    >
                      {todo.completed && <Check size={20} className="text-white" />}
                    </button>

                    {editingId === todo.id ? (
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                        autoFocus
                        className="flex-1 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                    ) : (
                      <span
                        onDoubleClick={() => startEdit(todo)}
                        className={`flex-1 text-lg cursor-pointer ${
                          todo.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-800 dark:text-gray-100'
                        }`}
                      >
                        {todo.text}
                      </span>
                    )}

                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={() => startEdit(todo)}
                        className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition"
                      >
                        <Edit2 size={20} />
                      </button>
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>

            {/* Footer */}
            {todos.length > 0 && (
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-200 dark:border-gray-600">
                <p className="text-gray-600 dark:text-gray-300">
                  {completedCount} of {todos.length} completed
                </p>

                <div className="flex gap-2">
                  {(['all', 'active', 'completed'] as Filter[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-6 py-2 rounded-xl font-medium capitalize transition ${
                        filter === f
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {completedCount > 0 && (
                  <button
                    onClick={clearCompleted}
                    className="text-red-600 hover:text-red-700 font-medium transition"
                  >
                    Clear Completed
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;