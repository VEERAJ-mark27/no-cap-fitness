
import { useEffect, useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Loader2,
} from "lucide-react";
import api from "../api/client";
import "./KnowledgeLibrary.css";

function KnowledgeLibrary() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: "",
    url: "",
    category: "General",
    notes: "",
  };

  const [form, setForm] = useState(emptyForm);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await api.get("/knowledge/");
      setResources(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load resources.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        ...form,
        title: form.title.trim(),
        url: form.url.trim(),
        notes: form.notes.trim() || null,
      };

      if (editingId) {
        await api.put(`/knowledge/${editingId}`, payload);
      } else {
        await api.post("/knowledge/", payload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingId(null);
      await fetchResources();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to save resource.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (resource) => {
    setForm({
      title: resource.title,
      url: resource.url,
      category: resource.category,
      notes: resource.notes || "",
    });
    setEditingId(resource.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this resource?")) return;

    try {
      await api.delete(`/knowledge/${id}`);
      await fetchResources();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete resource.");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const filteredResources = resources.filter((resource) =>
    `${resource.title} ${resource.category} ${resource.notes || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="page-content knowledge-page">
      <section className="knowledge-heading">
        <div>
          <div className="eyebrow">YOUR FITNESS RESEARCH SPACE</div>
          <h1>Knowledge Library</h1>
          <p>Save and organize the fitness knowledge you want to revisit.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Resource
        </button>
      </section>

      <section className="knowledge-stats">
        <div className="knowledge-stat">
          <BookOpen size={20} />
          <div>
            <strong>{resources.length}</strong>
            <span>Saved resources</span>
          </div>
        </div>
      </section>

      {showForm && (
        <section className="panel knowledge-form-panel">
          <div className="knowledge-form-heading">
            <h3>{editingId ? "Edit Resource" : "Add New Resource"}</h3>
            <button className="knowledge-icon-button" onClick={closeForm}>
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="knowledge-form">
            <label>
              Resource title
              <input
                required
                maxLength={200}
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="e.g. Hypertrophy Training Guide"
              />
            </label>

            <label>
              URL
              <input
                required
                type="url"
                maxLength={1000}
                value={form.url}
                onChange={(e) =>
                  setForm({ ...form, url: e.target.value })
                }
                placeholder="https://example.com"
              />
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                <option>General</option>
                <option>Research</option>
                <option>Exercise Science</option>
                <option>Nutrition</option>
                <option>Recovery</option>
                <option>Training</option>
              </select>
            </label>

            <label>
              Personal notes
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
                placeholder="What did you learn? Why is this useful?"
              />
            </label>

            <div className="knowledge-form-actions">
              <button type="button" className="secondary-button" onClick={closeForm}>
                Cancel
              </button>
              <button type="submit" className="primary-button" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Resource" : "Save Resource"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel knowledge-library-panel">
        <div className="knowledge-toolbar">
          <div>
            <h3>Saved Resources</h3>
            <p>Your collected fitness references</p>
          </div>

          <div className="knowledge-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources..."
            />
          </div>
        </div>

        {error && <p className="knowledge-error">{error}</p>}

        {loading ? (
          <div className="knowledge-empty">
            <Loader2 className="knowledge-spinner" size={25} />
            <p>Loading your library...</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="knowledge-empty">
            <BookOpen size={34} />
            <h3>{search ? "No matching resources" : "Your library is empty"}</h3>
            <p>
              {search
                ? "Try another search term."
                : "Save articles, research and fitness references to get started."}
            </p>
          </div>
        ) : (
          <div className="knowledge-resource-list">
            {filteredResources.map((resource) => (
              <article className="knowledge-resource" key={resource.id}>
                <div className="knowledge-resource-icon">
                  <BookOpen size={20} />
                </div>

                <div className="knowledge-resource-content">
                  <div className="knowledge-resource-top">
                    <span className="knowledge-category">{resource.category}</span>
                    <span className="knowledge-date">
                      {new Date(resource.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3>{resource.title}</h3>
                  {resource.notes && <p>{resource.notes}</p>}

                  <a href={resource.url} target="_blank" rel="noreferrer">
                    Open source <ExternalLink size={14} />
                  </a>
                </div>

                <div className="knowledge-resource-actions">
                  <button
                    className="knowledge-icon-button"
                    onClick={() => handleEdit(resource)}
                    title="Edit resource"
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    className="knowledge-icon-button delete"
                    onClick={() => handleDelete(resource.id)}
                    title="Delete resource"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default KnowledgeLibrary;
