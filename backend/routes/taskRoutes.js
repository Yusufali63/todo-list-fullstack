const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const protect = require("../middleware/auth");

const router = express.Router();

const allowedFields = [
  "title",
  "description",
  "isCompleted",
  "dueDate"
];

// Validate task information
function validateTaskData(data, isUpdate = false) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return "Please provide valid task information";
  }

  const fields = Object.keys(data);

  if (
    fields.length === 0 ||
    fields.some(field => !allowedFields.includes(field))
  ) {
    return "Please provide valid task fields";
  }

  if ("title" in data) {
    if (
      typeof data.title !== "string" ||
      !data.title.trim()
    ) {
      return "Task title is required";
    }

    if (data.title.trim().length > 100) {
      return "Title cannot exceed 100 characters";
    }
  } else if (!isUpdate) {
    return "Task title is required";
  }

  if (
    "description" in data &&
    typeof data.description !== "string"
  ) {
    return "Description must be a string";
  }

  if (
    "isCompleted" in data &&
    typeof data.isCompleted !== "boolean"
  ) {
    return "isCompleted must be true or false";
  }

  if ("dueDate" in data && data.dueDate !== null) {
    if (
      typeof data.dueDate !== "string" ||
      !data.dueDate.trim() ||
      isNaN(Date.parse(data.dueDate))
    ) {
      return "Please provide a valid due date";
    }
  }

  return null;
}

// Protect all task routes
router.use(protect);

// 1. CREATE TASK
router.post("/", async (req, res, next) => {
  try {
    const validationError = validateTaskData(req.body);

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const newTask = new Task({
      ...req.body,
      user: req.user.id
    });

    const savedTask = await newTask.save();

    res.status(201).json(savedTask);
  } catch (error) {
    next(error);
  }
});

// 2. GET ALL TASKS
router.get("/", async (req, res, next) => {
  try {
    const { completed } = req.query;

    const filter = {
      user: req.user.id
    };

    if (completed !== undefined) {
      if (completed !== "true" && completed !== "false") {
        return res.status(400).json({
          message: "completed must be true or false"
        });
      }

      filter.isCompleted = completed === "true";
    }

    const tasks = await Task.find(filter);

    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
});

// 3. GET A SINGLE TASK
router.get("/:id", async (req, res, next) => {
  try {
    const taskId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(taskId)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    const task = await Task.findOne({
      _id: taskId,
      user: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
});

// 4. UPDATE TASK
router.patch("/:id", async (req, res, next) => {
  try {
    const taskId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(taskId)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    const validationError = validateTaskData(req.body, true);

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: taskId,
        user: req.user.id
      },
      req.body,
      {
        new: true,
        runValidators: true,
        upsert: false
      }
    );

    if (!updatedTask) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
});

// 5. DELETE TASK
router.delete("/:id", async (req, res, next) => {
  try {
    const taskId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(taskId)) {
      return res.status(400).json({
        message: "Invalid task ID"
      });
    }

    const deletedTask = await Task.findOneAndDelete({
      _id: taskId,
      user: req.user.id
    });

    if (!deletedTask) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    res.status(200).json({
      message: "Task deleted successfully",
      task: deletedTask
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
