const fs = require("fs");
const path = require("path");

// Path to JSON file
const FILE_PATH = path.join(__dirname, "tasks.json");

// Read tasks from file
function readTasks() {
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, JSON.stringify([]));
  }
  return JSON.parse(fs.readFileSync(FILE_PATH, "utf-8"));
}

// Write tasks to file
function writeTasks(tasks) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2));
}

// Get command-line arguments
const [, , command, ...args] = process.argv;
let tasks = readTasks();

// Handle commands
switch (command) {

  case "add": {
    const description = args.join(" ");
    if (!description) {
      console.log("❌ Please provide a task description");
      break;
    }

    const task = {
      id: Date.now(),
      description,
      status: "todo",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasks.push(task);
    writeTasks(tasks);
    console.log("✅ Task added");
    break;
  }

  case "update": {
    const id = Number(args[0]);
    const newDescription = args.slice(1).join(" ");

    const task = tasks.find(t => t.id === id);
    if (!task) {
      console.log("❌ Task not found");
      break;
    }

    task.description = newDescription;
    task.updatedAt = new Date().toISOString();
    writeTasks(tasks);
    console.log("✅ Task updated");
    break;
  }

  case "delete": {
    const id = Number(args[0]);
    const originalLength = tasks.length;

    tasks = tasks.filter(t => t.id !== id);

    if (tasks.length === originalLength) {
      console.log("❌ Task not found");
      break;
    }

    writeTasks(tasks);
    console.log("🗑️ Task deleted");
    break;
  }

  case "mark": {
    const id = Number(args[0]);
    const status = args[1];

    const allowedStatus = ["todo", "in-progress", "done"];
    if (!allowedStatus.includes(status)) {
      console.log("❌ Invalid status");
      break;
    }

    const task = tasks.find(t => t.id === id);
    if (!task) {
      console.log("❌ Task not found");
      break;
    }

    task.status = status;
    task.updatedAt = new Date().toISOString();
    writeTasks(tasks);
    console.log(`✅ Task marked as ${status}`);
    break;
  }

  case "list": {
    const filter = args[0];
    const result = filter ? tasks.filter(t => t.status === filter) : tasks;

    if (result.length === 0) {
      console.log("📭 No tasks found");
      break;
    }

    result.forEach(t => {
      console.log(`${t.id} | ${t.description} | ${t.status}`);
    });
    break;
  }

  default:
    console.log(`
Usage:
 node index.js add "Task description"
 node index.js update <id> "New description"
 node index.js delete <id>
 node index.js mark <id> <todo|in-progress|done>
 node index.js list
 node index.js list <status>
`);
}
