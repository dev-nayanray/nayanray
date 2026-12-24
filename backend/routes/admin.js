import express from "express";
import Joi from "joi";
import bcrypt from "bcryptjs";
import multer from "multer";
import fs from "fs";
import path from "path";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";
import { upload, uploadPdf, UPLOADS_DIR, generateFilename, detectImageType, isPdf } from "../middleware/upload.js";
import { sanitizeBlogHtml } from "../lib/sanitize.js";
import { supabase, SUPABASE_STORAGE_BUCKET, isSupabaseStorageConfigured } from "../lib/supabaseClient.js";
import Project from "../models/Project.js";
import BlogPost from "../models/BlogPost.js";
import Service from "../models/Service.js";
import ContactMessage from "../models/ContactMessage.js";
import Proposal, { PROPOSAL_STATUSES } from "../models/Proposal.js";
import User from "../models/User.js";
import SiteSetting from "../models/SiteSetting.js";
import Media from "../models/Media.js";
import { CONTENT_BLOCKS } from "../lib/contentBlocks.js";
import { siteSettingsSchema, SITE_SETTINGS_KEY } from "../lib/siteSettings.js";

const router = express.Router();

// Apply auth middleware to all admin routes
router.use(authenticateToken);
router.use(requireAdmin);

// The upload already succeeded, so a failure to list it in the media
// library is logged and never fails the upload.
const recordMedia = async (row) => {
  try {
    await Media.create(row);
  } catch (err) {
    console.error("Could not record upload in media library:", err.message);
  }
};

// POST /api/admin/upload — image upload used by Project/Blog forms.
// Uploads to Supabase Storage when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY
// are configured (recommended for any deployed/"live" server, since most
// hosts have an ephemeral or read-only filesystem). Falls back to writing
// into backend/uploads/ for local development without a Supabase project.
router.post("/upload", (req, res) => {
  upload.single("image")(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "Image must be smaller than 5MB" });
      }
      return res.status(400).json({ error: err.message || "Upload failed" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // The browser-supplied type can't be trusted; check the file's own bytes.
    const mimetype = detectImageType(req.file.buffer);
    if (!mimetype) {
      return res.status(400).json({ error: "File is not a valid JPEG, PNG, WEBP, or GIF image" });
    }

    const filename = generateFilename(mimetype);

    try {
      if (isSupabaseStorageConfigured()) {
        const { error: uploadError } = await supabase.storage
          .from(SUPABASE_STORAGE_BUCKET)
          .upload(filename, req.file.buffer, {
            contentType: mimetype,
            upsert: false,
          });

        if (uploadError) {
          console.error("Supabase Storage upload failed:", uploadError.message);
          return res.status(502).json({
            error: `Image storage upload failed: ${uploadError.message}`,
          });
        }

        const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(filename);
        await recordMedia({ url: data.publicUrl, filename, kind: "image", mimeType: mimetype, size: req.file.size, storage: "supabase" });
        return res.status(201).json({ url: data.publicUrl, filename });
      }

      // Local-disk fallback (development only)
      fs.writeFileSync(path.join(UPLOADS_DIR, filename), req.file.buffer);
      const url = `${req.protocol}://${req.get("host")}/uploads/${filename}`;
      await recordMedia({ url, filename, kind: "image", mimeType: mimetype, size: req.file.size, storage: "local" });
      return res.status(201).json({ url, filename });
    } catch (storageErr) {
      console.error("Image upload failed:", storageErr);
      return res.status(500).json({ error: "Image upload failed. Please try again." });
    }
  });
});

// Only web links: plain uri() also accepts javascript: and data: URLs.
const webUrl = () => Joi.string().uri({ scheme: ["http", "https"] });
const slug = () => Joi.string().pattern(/^(?!\d+$)[a-z0-9]+(-[a-z0-9]+)*$/, "slug").max(255);

// Project CRUD
const projectSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  slug: slug().allow(null, ""),
  description: Joi.string().min(1).required(),
  images: Joi.array().items(webUrl()).min(1).max(8).required(),
  liveLink: webUrl().allow(null, ""),
  githubLink: webUrl().allow(null, ""),
  technologies: Joi.array().items(Joi.string()).required(),
  category: Joi.string().required(),
  icon: Joi.string().required(),
  gradient: Joi.string().required(),
  featured: Joi.boolean().default(false),
  // No defaults: an edit that leaves these out keeps the saved values.
  published: Joi.boolean(),
  sortOrder: Joi.number().integer().min(0).max(100000),
});

// GET /api/admin/projects
router.get("/projects", async (req, res) => {
  try {
    // Same order as the site, so Move up / Move down match what visitors see.
    const projects = await Project.findAll({
      order: [
        ["sortOrder", "ASC"],
        ["id", "ASC"],
      ],
    });
    res.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// POST /api/admin/projects
router.post("/projects", async (req, res) => {
  try {
    const { error, value } = projectSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    // New projects go to the end of the list unless an order is given.
    if (value.sortOrder === undefined) {
      const last = (await Project.max("sortOrder")) || 0;
      value.sortOrder = last + 10;
    }
    const project = await Project.create(value);
    res.status(201).json(project);
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ error: "Failed to create project" });
  }
});

// PUT /api/admin/projects/:id
router.put("/projects/:id", async (req, res) => {
  try {
    const { error, value } = projectSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const [updated] = await Project.update(value, { where: { id: req.params.id } });
    if (!updated) {
      return res.status(404).json({ error: "Project not found" });
    }
    const project = await Project.findByPk(req.params.id);
    res.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: "Failed to update project" });
  }
});

// PUT /api/admin/projects-order — body { ids: [3, 1, 2] } sets the site order.
// Every project must be listed exactly once, so a stale list can't drop one.
router.put("/projects-order", async (req, res) => {
  const { error, value } = Joi.object({
    ids: Joi.array().items(Joi.number().integer().positive()).unique().min(1).max(500).required(),
  }).validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  try {
    const existing = await Project.findAll({ attributes: ["id"] });
    const known = new Set(existing.map((p) => p.id));
    if (known.size !== value.ids.length || !value.ids.every((id) => known.has(id))) {
      return res.status(409).json({ error: "The project list changed. Reload and try again." });
    }
    await Project.sequelize.transaction(async (transaction) => {
      for (const [index, id] of value.ids.entries()) {
        await Project.update({ sortOrder: (index + 1) * 10 }, { where: { id }, transaction });
      }
    });
    const projects = await Project.findAll({
      order: [
        ["sortOrder", "ASC"],
        ["id", "ASC"],
      ],
    });
    res.json(projects);
  } catch (err) {
    console.error("Error reordering projects:", err);
    res.status(500).json({ error: "Failed to save the project order" });
  }
});

// PATCH /api/admin/projects/:id/published — body { published: true|false }
router.patch("/projects/:id/published", async (req, res) => {
  const { error, value } = Joi.object({ published: Joi.boolean().required() }).validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  try {
    const [updated] = await Project.update(value, { where: { id: req.params.id } });
    if (!updated) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json(await Project.findByPk(req.params.id));
  } catch (err) {
    console.error("Error updating project visibility:", err);
    res.status(500).json({ error: "Failed to update the project" });
  }
});

// DELETE /api/admin/projects/:id
router.delete("/projects/:id", async (req, res) => {
  try {
    const deleted = await Project.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ error: "Failed to delete project" });
  }
});

// Blog CRUD
const blogSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  slug: slug().allow(null, ""),
  date: Joi.string().required(),
  author: Joi.string().required(),
  excerpt: Joi.string().required(),
  content: Joi.string().allow(null, ""),
  image: webUrl().required(),
  readTime: Joi.string().required(),
  category: Joi.string().required(),
  tags: Joi.array().items(Joi.string()).required(),
  metaTitle: Joi.string().allow(null, ""),
  metaDescription: Joi.string().allow(null, ""),
  status: Joi.string().valid("published", "draft").default("published"),
  featured: Joi.boolean().default(false),
  // Empty means "as soon as it's published".
  publishAt: Joi.date().iso().allow(null, "").empty("").default(null),
});

// GET /api/admin/blog
router.get("/blog", async (req, res) => {
  try {
    const posts = await BlogPost.findAll({ order: [["id", "DESC"]] });
    res.json(posts);
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    res.status(500).json({ error: "Failed to fetch blog posts" });
  }
});

// POST /api/admin/blog
router.post("/blog", async (req, res) => {
  try {
    const { error, value } = blogSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    value.content = sanitizeBlogHtml(value.content);
    const post = await BlogPost.create(value);
    res.status(201).json(post);
  } catch (error) {
    console.error("Error creating blog post:", error);
    res.status(500).json({ error: "Failed to create blog post" });
  }
});

// PUT /api/admin/blog/:id
router.put("/blog/:id", async (req, res) => {
  try {
    const { error, value } = blogSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    value.content = sanitizeBlogHtml(value.content);
    const [updated] = await BlogPost.update(value, { where: { id: req.params.id } });
    if (!updated) {
      return res.status(404).json({ error: "Blog post not found" });
    }
    const post = await BlogPost.findByPk(req.params.id);
    res.json(post);
  } catch (error) {
    console.error("Error updating blog post:", error);
    res.status(500).json({ error: "Failed to update blog post" });
  }
});

// DELETE /api/admin/blog/:id
router.delete("/blog/:id", async (req, res) => {
  try {
    const deleted = await BlogPost.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ error: "Blog post not found" });
    }
    res.json({ message: "Blog post deleted successfully" });
  } catch (error) {
    console.error("Error deleting blog post:", error);
    res.status(500).json({ error: "Failed to delete blog post" });
  }
});

// Services CRUD
const serviceSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().required(),
  icon: Joi.string().required(),
  features: Joi.array().items(Joi.string()).required(),
});

// GET /api/admin/services
router.get("/services", async (req, res) => {
  try {
    const services = await Service.findAll({ order: [["id", "DESC"]] });
    res.json(services);
  } catch (error) {
    console.error("Error fetching services:", error);
    res.status(500).json({ error: "Failed to fetch services" });
  }
});

// POST /api/admin/services
router.post("/services", async (req, res) => {
  try {
    const { error, value } = serviceSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const service = await Service.create(value);
    res.status(201).json(service);
  } catch (error) {
    console.error("Error creating service:", error);
    res.status(500).json({ error: "Failed to create service" });
  }
});

// PUT /api/admin/services/:id
router.put("/services/:id", async (req, res) => {
  try {
    const { error, value } = serviceSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const [updated] = await Service.update(value, { where: { id: req.params.id } });
    if (!updated) {
      return res.status(404).json({ error: "Service not found" });
    }
    const service = await Service.findByPk(req.params.id);
    res.json(service);
  } catch (error) {
    console.error("Error updating service:", error);
    res.status(500).json({ error: "Failed to update service" });
  }
});

// DELETE /api/admin/services/:id
router.delete("/services/:id", async (req, res) => {
  try {
    const deleted = await Service.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ error: "Service not found" });
    }
    res.json({ message: "Service deleted successfully" });
  } catch (error) {
    console.error("Error deleting service:", error);
    res.status(500).json({ error: "Failed to delete service" });
  }
});

// Contact Messages
// GET /api/admin/contacts
router.get("/contacts", async (req, res) => {
  try {
    const messages = await ContactMessage.findAll({
      order: [["createdAt", "DESC"]],
    });
    res.json(messages);
  } catch (error) {
    console.error("Error fetching contact messages:", error);
    res.status(500).json({ error: "Failed to fetch contact messages" });
  }
});

// PATCH /api/admin/contacts/read-all — marks every message read.
router.patch("/contacts/read-all", async (req, res) => {
  try {
    const [count] = await ContactMessage.update({ isRead: true }, { where: { isRead: false } });
    res.json({ updated: count });
  } catch (err) {
    console.error("Error marking messages read:", err);
    res.status(500).json({ error: "Failed to mark messages read" });
  }
});

// PATCH /api/admin/contacts/:id/read — body { isRead: true|false }
router.patch("/contacts/:id/read", async (req, res) => {
  const { error, value } = Joi.object({ isRead: Joi.boolean().required() }).validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  try {
    const [updated] = await ContactMessage.update(value, { where: { id: req.params.id } });
    if (!updated) {
      return res.status(404).json({ error: "Contact message not found" });
    }
    res.json(await ContactMessage.findByPk(req.params.id));
  } catch (err) {
    console.error("Error updating message:", err);
    res.status(500).json({ error: "Failed to update the message" });
  }
});

// DELETE /api/admin/contacts/:id
router.delete("/contacts/:id", async (req, res) => {
  try {
    const deleted = await ContactMessage.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ error: "Contact message not found" });
    }
    res.json({ message: "Contact message deleted successfully" });
  } catch (error) {
    console.error("Error deleting contact message:", error);
    res.status(500).json({ error: "Failed to delete contact message" });
  }
});

// Proposals
// GET /api/admin/proposals
router.get("/proposals", async (req, res) => {
  try {
    const proposals = await Proposal.findAll({ order: [["createdAt", "DESC"]] });
    res.json(proposals);
  } catch (error) {
    console.error("Error fetching proposals:", error);
    res.status(500).json({ error: "Failed to fetch proposals" });
  }
});

// PATCH /api/admin/proposals/:id/status
const proposalStatusSchema = Joi.object({
  status: Joi.string().valid(...PROPOSAL_STATUSES).required(),
});

router.patch("/proposals/:id/status", async (req, res) => {
  try {
    const { error, value } = proposalStatusSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const [updated] = await Proposal.update(value, { where: { id: req.params.id } });
    if (!updated) {
      return res.status(404).json({ error: "Proposal not found" });
    }
    const proposal = await Proposal.findByPk(req.params.id);
    res.json(proposal);
  } catch (error) {
    console.error("Error updating proposal status:", error);
    res.status(500).json({ error: "Failed to update proposal status" });
  }
});

// DELETE /api/admin/proposals/:id
router.delete("/proposals/:id", async (req, res) => {
  try {
    const deleted = await Proposal.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ error: "Proposal not found" });
    }
    res.json({ message: "Proposal deleted successfully" });
  } catch (error) {
    console.error("Error deleting proposal:", error);
    res.status(500).json({ error: "Failed to delete proposal" });
  }
});

// User CRUD
const userSchema = Joi.object({
  username: Joi.string().min(1).max(255).required(),
  email: Joi.string().email().required(),
  // Same policy as /auth/register and the seeder.
  password: Joi.string().min(12).max(128)
    .pattern(/[A-Z]/, "uppercase").pattern(/[a-z]/, "lowercase")
    .pattern(/[0-9]/, "number").pattern(/[^A-Za-z0-9]/, "symbol")
    .when('$isUpdate', { is: true, then: Joi.optional(), otherwise: Joi.required() }),
  role: Joi.string().valid('admin', 'user').default('user'),
});

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [["id", "DESC"]]
    });
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// POST /api/admin/users
router.post("/users", async (req, res) => {
  try {
    const { error, value } = userSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      where: { email: value.email }
    });
    if (existingUser) {
      return res.status(400).json({ error: "User with this email already exists" });
    }

    // Password is passed plain - the User model's beforeCreate hook hashes it.
    const user = await User.create(value);

    const { password, ...userWithoutPassword } = user.toJSON();
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

// PUT /api/admin/users/:id
router.put("/users/:id", async (req, res) => {
  try {
    const { error, value } = userSchema.validate(req.body, { context: { isUpdate: true }, stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const updateData = { ...value };
    if (value.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(value.password, salt);
    } else {
      delete updateData.password;
    }

    const [updated] = await User.update(updateData, { where: { id: req.params.id } });
    if (!updated) {
      return res.status(404).json({ error: "User not found" });
    }
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    res.json(user);
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Failed to update user" });
  }
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", async (req, res) => {
  try {
    // Prevent deleting the current admin user
    if (req.user.id === parseInt(req.params.id)) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }

    const deleted = await User.destroy({ where: { id: req.params.id } });
    if (!deleted) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

// Site settings
// GET /api/admin/settings
router.get("/settings", async (req, res) => {
  try {
    const row = await SiteSetting.findByPk(SITE_SETTINGS_KEY);
    res.json(row?.value || {});
  } catch (err) {
    console.error("Error fetching site settings:", err);
    res.status(500).json({ error: "Failed to fetch site settings" });
  }
});

// PUT /api/admin/settings — replaces the saved settings
router.put("/settings", async (req, res) => {
  const { error, value } = siteSettingsSchema.validate(req.body, { stripUnknown: true });
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  try {
    await SiteSetting.upsert({ key: SITE_SETTINGS_KEY, value });
    res.json(value);
  } catch (err) {
    console.error("Error saving site settings:", err);
    res.status(500).json({ error: "Failed to save site settings" });
  }
});

// POST /api/admin/upload-resume — PDF upload for the Download resume button.
router.post("/upload-resume", (req, res) => {
  uploadPdf.single("file")(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "The PDF must be smaller than 10MB" });
      }
      return res.status(400).json({ error: err.message || "Upload failed" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file provided" });
    }
    // Check the file's own bytes, not the browser's claim.
    if (!isPdf(req.file.buffer)) {
      return res.status(400).json({ error: "File is not a valid PDF" });
    }

    const filename = `resume-${generateFilename("application/pdf")}`;
    try {
      if (isSupabaseStorageConfigured()) {
        const { error: uploadError } = await supabase.storage
          .from(SUPABASE_STORAGE_BUCKET)
          .upload(filename, req.file.buffer, { contentType: "application/pdf", upsert: false });
        if (uploadError) {
          console.error("Supabase Storage resume upload failed:", uploadError.message);
          return res.status(502).json({ error: `File storage upload failed: ${uploadError.message}` });
        }
        const { data } = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(filename);
        await recordMedia({ url: data.publicUrl, filename, kind: "pdf", mimeType: "application/pdf", size: req.file.size, storage: "supabase" });
        return res.status(201).json({ url: data.publicUrl, filename });
      }

      // Local-disk fallback (development only)
      fs.writeFileSync(path.join(UPLOADS_DIR, filename), req.file.buffer);
      const url = `${req.protocol}://${req.get("host")}/uploads/${filename}`;
      await recordMedia({ url, filename, kind: "pdf", mimeType: "application/pdf", size: req.file.size, storage: "local" });
      return res.status(201).json({ url, filename });
    } catch (storageErr) {
      console.error("Resume upload failed:", storageErr);
      return res.status(500).json({ error: "Upload failed. Please try again." });
    }
  });
});

// Portfolio content sections (case studies, experience, current work)
// GET /api/admin/content/:key — saved value, or null if never saved
router.get("/content/:key", async (req, res) => {
  if (!CONTENT_BLOCKS[req.params.key]) {
    return res.status(404).json({ error: "Unknown content section" });
  }
  try {
    const row = await SiteSetting.findByPk(req.params.key);
    res.json({ value: row ? row.value : null });
  } catch (err) {
    console.error("Error fetching content:", err);
    res.status(500).json({ error: "Failed to fetch content" });
  }
});

// PUT /api/admin/content/:key — body { value: [...] }
router.put("/content/:key", async (req, res) => {
  const schema = CONTENT_BLOCKS[req.params.key];
  if (!schema) {
    return res.status(404).json({ error: "Unknown content section" });
  }
  const { error, value } = schema.validate(req.body?.value, { stripUnknown: true });
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  try {
    await SiteSetting.upsert({ key: req.params.key, value });
    res.json({ value });
  } catch (err) {
    console.error("Error saving content:", err);
    res.status(500).json({ error: "Failed to save content" });
  }
});

// DELETE /api/admin/content/:key — go back to the site's built-in version
router.delete("/content/:key", async (req, res) => {
  if (!CONTENT_BLOCKS[req.params.key]) {
    return res.status(404).json({ error: "Unknown content section" });
  }
  try {
    await SiteSetting.destroy({ where: { key: req.params.key } });
    res.json({ value: null });
  } catch (err) {
    console.error("Error resetting content:", err);
    res.status(500).json({ error: "Failed to reset content" });
  }
});

// Media library
// Where a file's link is used, so a file in use is never deleted.
const findMediaUses = async (url) => {
  const uses = [];
  const projects = await Project.findAll({ attributes: ["title", "images"] });
  for (const p of projects) {
    if (JSON.stringify(p.images || []).includes(url)) uses.push(`Project: ${p.title}`);
  }
  const posts = await BlogPost.findAll({ attributes: ["title", "image", "content"] });
  for (const b of posts) {
    if (b.image === url || (b.content || "").includes(url)) uses.push(`Blog post: ${b.title}`);
  }
  const settings = await SiteSetting.findAll();
  for (const s of settings) {
    if (JSON.stringify(s.value || {}).includes(url)) {
      uses.push(s.key === "site" ? "Site settings" : `Content: ${s.key}`);
    }
  }
  return uses;
};

// GET /api/admin/media — newest first, with where each file is used
router.get("/media", async (req, res) => {
  try {
    const items = await Media.findAll({ order: [["createdAt", "DESC"]], limit: 500 });
    const out = [];
    for (const item of items) {
      out.push({ ...item.toJSON(), usedIn: await findMediaUses(item.url) });
    }
    res.json(out);
  } catch (err) {
    console.error("Error fetching media:", err);
    res.status(500).json({ error: "Failed to fetch media" });
  }
});

// DELETE /api/admin/media/:id — removes the file, unless something uses it
router.delete("/media/:id", async (req, res) => {
  try {
    const item = await Media.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ error: "File not found" });
    }
    const uses = await findMediaUses(item.url);
    if (uses.length > 0) {
      return res.status(409).json({ error: `This file is still used in: ${uses.join(", ")}` });
    }
    if (item.storage === "supabase" && isSupabaseStorageConfigured()) {
      const { error: removeError } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).remove([item.filename]);
      if (removeError) {
        return res.status(502).json({ error: `File storage refused the delete: ${removeError.message}` });
      }
    } else if (item.storage === "local") {
      const file = path.join(UPLOADS_DIR, path.basename(item.filename));
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    await item.destroy();
    res.json({ message: "File deleted" });
  } catch (err) {
    console.error("Error deleting media:", err);
    res.status(500).json({ error: "Failed to delete the file" });
  }
});

// GET /api/admin/export — one JSON backup of the portfolio content.
// Messages, proposals, users and licenses hold other people's details,
// so they're left out.
router.get("/export", async (req, res) => {
  try {
    const [projects, blogPosts, services, settings, media] = await Promise.all([
      Project.findAll({ order: [["id", "ASC"]] }),
      BlogPost.findAll({ order: [["id", "ASC"]] }),
      Service.findAll({ order: [["id", "ASC"]] }),
      SiteSetting.findAll(),
      Media.findAll({ order: [["id", "ASC"]] }),
    ]);
    const stamp = new Date().toISOString().slice(0, 10);
    res.set("Content-Disposition", `attachment; filename="nayanray-backup-${stamp}.json"`);
    res.json({
      exportedAt: new Date().toISOString(),
      projects,
      blogPosts,
      services,
      settings: Object.fromEntries(settings.map((s) => [s.key, s.value])),
      media,
    });
  } catch (err) {
    console.error("Error exporting content:", err);
    res.status(500).json({ error: "Failed to export content" });
  }
});

export default router;
