const taskBox = document.getElementById("inputBox");
const plusBtn = document.getElementById("addBtn");
const todolist = document.getElementById("task-list");
const progressBar = document.getElementById("progress");
const progressNumber = document.getElementById("numbers");

// Variable to keep track of the item being edited
let currentEditItem = null;
let isLoading = false;

// Function to create a new task item
const addTask = (taskText) => {
  const listItem = document.createElement("li");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.classList.add("task-check");
  listItem.appendChild(checkbox);

  const p = document.createElement("p");
  p.textContent = taskText;
  listItem.appendChild(p);

  // when checkbox changes, update progress + storage
  checkbox.addEventListener("change", () => {
    updateProgress();
    updateLocalStorage();
  });

  // Make task draggable
  listItem.draggable = true;

  // When drag starts, store the dragged item
  listItem.addEventListener("dragstart", (e) => {
    listItem.classList.add("dragging");
  });

  // When drag ends, remove the dragging class
  listItem.addEventListener("dragend", (e) => {
    listItem.classList.remove("dragging");
    updateOrderInStorage(); // Save new order after drag
  });

  // Edit button
  const editBtn = document.createElement("button");
  editBtn.classList.add("edit-btn");
  editBtn.innerHTML = "<i class='fa-solid fa-pen-to-square'></i>";
  listItem.appendChild(editBtn);

  // Edit button functionality
  editBtn.addEventListener("click", () => {
    taskBox.value = p.textContent;
    taskBox.focus();
    plusBtn.innerHTML = "Edit";
    currentEditItem = listItem;
  });

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.innerHTML = "<i class='fa fa-trash'></i>";
  listItem.appendChild(deleteBtn);

  // Delete button functionality
  deleteBtn.addEventListener("click", () => {
    todolist.removeChild(listItem);

    if (currentEditItem === listItem) {
      currentEditItem = null;
      plusBtn.textContent = "Add";
      taskBox.value = "";
    }

    updateProgress();
    updateLocalStorage();
  });

  todolist.appendChild(listItem);
  taskBox.value = "";

  if (!isLoading) saveLocalTodoList(taskText);
  updateProgress();
};

// If task is empty, alert user, else add task
plusBtn.addEventListener("click", () => {
  const taskText = taskBox.value.trim();
  if (taskText === "") {
    alert("You must add a task!");
    return;
  }

  // Check if we are editing an existing task, Update existing task instead of creating new one
  if (currentEditItem) {
    const p = currentEditItem.querySelector("p");
    const oldText = currentEditItem.dataset.original || p.textContent;
    p.textContent = taskText;

    // Update localStorage here
    const list = JSON.parse(localStorage.getItem("OnlineSources")) || [];
    const i = list.indexOf(oldText);
    if (i !== -1) list[i] = taskText;
    localStorage.setItem("OnlineSources", JSON.stringify(list));

    currentEditItem = null;
    plusBtn.textContent = "Add";
    taskBox.value = "";
  } else {
    // Add new task
    addTask(taskText);
  }
});

// Allow adding task by pressing Enter key
taskBox.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault(); // Prevent form submission if inside a form
    plusBtn.click();
  }
});

// Cancel edit mode if user clicks outside input or button
document.addEventListener("click", (e) => {
  if (
    currentEditItem && // only if we are editing
    !taskBox.contains(e.target) && // click not inside input
    !plusBtn.contains(e.target) && // click not on Add/Edit button
    !e.target.closest(".edit-btn") // NEW → avoid cancelling if clicking edit button
  ) {
    currentEditItem = null;
    plusBtn.textContent = "Add";
    taskBox.value = "";
  }
});

// Function to save todo list to local storage (no duplicates)
const saveLocalTodoList = (todo) => {
  let OnlineSources = JSON.parse(localStorage.getItem("OnlineSources")) || [];

  // Prevent duplicates (case-insensitive)
  const isDuplicate = OnlineSources.some(
    (item) => item.toLowerCase() === todo.toLowerCase()
  );

  if (!isDuplicate) {
    OnlineSources.push(todo);
    localStorage.setItem("OnlineSources", JSON.stringify(OnlineSources));
  }
};

// Load saved todo list from localStorage when page loads
window.addEventListener("DOMContentLoaded", () => {
  // Tell app that we are loading data (so it won’t save again)
  isLoading = true;

  const savedTasks = JSON.parse(localStorage.getItem("OnlineSources")) || [];

  // Add each saved task to the visible list
  savedTasks.forEach((task) => addTask(task));

  // Loading finished
  isLoading = false;
  updateProgress();
});

// Drag-and-drop functionality
todolist.addEventListener("dragover", (e) => {
  e.preventDefault(); // Allow drop

  const draggingItem = document.querySelector(".dragging");
  const afterElement = getDragAfterElement(todolist, e.clientY);

  if (afterElement == null) {
    todolist.appendChild(draggingItem);
  } else {
    todolist.insertBefore(draggingItem, afterElement);
  }
});

// Helper function to get the element after which the dragged item should be placed
function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll("li:not(.dragging)"),
  ];

  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY }
  ).element;
}

// Update localStorage with new order after drag-and-drop
function updateOrderInStorage() {
  const newOrder = Array.from(todolist.querySelectorAll("li p")).map(
    (p) => p.textContent
  );
  localStorage.setItem("OnlineSources", JSON.stringify(newOrder));
}

// Update progress bar and number display
const updateProgress = () => {
  const tasks = todolist.children.length;
  const completed = Array.from(todolist.children).filter(
    (li) => li.querySelector("input[type='checkbox']")?.checked
  ).length;

  const percent = tasks === 0 ? 0 : (completed / tasks) * 100;
  progressBar.style.width = `${percent}%`;
  progressNumber.textContent = `${completed}/${tasks}`;
};

// Function to update local storage based on current visible tasks
function updateLocalStorage() {
  const allTasks = Array.from(todolist.querySelectorAll("li p")).map(
    (p) => p.textContent
  );
  localStorage.setItem("OnlineSources", JSON.stringify(allTasks));
}
