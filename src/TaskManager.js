
import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

const TaskManager = () => {
  const [tasks, setTasks] = useState(() => {
    const storedTasks = localStorage.getItem('tasks');
    return storedTasks ? JSON.parse(storedTasks) : [];
  });
  const [taskText, setTaskText] = useState('');
  const [color, setColor] = useState('#000000');
  const [filterMonth, setFilterMonth] = useState('');
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (taskText.trim()) {
      const newTask = {
        id: Date.now(),
        text: taskText,
        color: color,
        category: category,
        date: new Date().toISOString().split('T')[0],
        dueDate: dueDate,
        completed: false
      };
      setTasks([newTask, ...tasks]);
      setTaskText('');
      setDueDate('');
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
  };

  const getFilteredTasks = () => {
    if (!filterMonth) return tasks;
    return tasks.filter(task => new Date(task.date).getMonth() + 1 === parseInt(filterMonth));
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text('Task Manager - Exported Tasks', 10, 10);
    getFilteredTasks().forEach((task, index) => {
      const y = 20 + index * 10;
      doc.text(`${task.completed ? '[x]' : '[ ]'} ${task.text} (${task.date}) - ${task.category || 'No Category'} - Due: ${task.dueDate || 'N/A'}`, 10, y);
    });
    doc.save('tasks.pdf');
  };

  const completedCount = tasks.filter(task => task.completed).length;
  const totalCount = tasks.length;

  const getCompletionStats = () => {
    const stats = {};
    tasks.forEach(task => {
      const month = new Date(task.date).toLocaleString('default', { month: 'short' });
      stats[month] = stats[month] || { completed: 0, total: 0 };
      stats[month].total++;
      if (task.completed) stats[month].completed++;
    });
    return Object.entries(stats).map(([month, data]) => ({
      month,
      Completed: data.completed,
      Incomplete: data.total - data.completed
    }));
  };

  const chartData = getCompletionStats();

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Task Manager</h1>
      <div className="flex mb-4 flex-wrap gap-2">
        <input
          type="text"
          value={taskText}
          onChange={(e) => setTaskText(e.target.value)}
          placeholder="Add a task"
          className="border p-2 flex-1"
        />
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="w-10 h-10"
        />
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="border p-2"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="border p-2"
        />
        <button onClick={addTask} className="bg-blue-500 text-white px-4 py-2 rounded">Add</button>
      </div>
      <div className="mb-4 flex justify-between items-center">
        <div>
          <label className="mr-2">Filter by month:</label>
          <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="border p-2">
            <option value="">All</option>
            {[...Array(12)].map((_, i) => (
              <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
        </div>
        <button onClick={exportToPDF} className="bg-green-500 text-white px-4 py-2 rounded">Export PDF</button>
      </div>
      <div className="mb-2 text-sm text-gray-700">Completed: {completedCount} / {totalCount}</div>
      <div className="mb-4">
        <h2 className="font-semibold mb-2">Monthly Completion Stats Chart:</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="Completed" fill="#4ade80" />
            <Bar dataKey="Incomplete" fill="#f87171" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul>
        {getFilteredTasks().map(task => (
          <li
            key={task.id}
            onClick={() => toggleTask(task.id)}
            style={{ backgroundColor: task.color }}
            className={`p-2 mb-2 cursor-pointer rounded ${task.completed ? 'line-through text-gray-500' : ''}`}
          >
            <div className="font-semibold">{task.text}</div>
            <div className="text-sm">Category: {task.category || 'No Category'} | Created: {task.date} | Due: {task.dueDate || 'N/A'}</div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TaskManager;
