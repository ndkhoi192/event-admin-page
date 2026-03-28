import { useState } from 'react'

function CategoriesManagement({
  categories,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}) {
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState({ id: '', name: '' })

  const handleCreate = () => {
    const name = newName.trim()
    if (!name) return
    onCreateCategory(name)
    setNewName('')
  }

  const handleUpdate = () => {
    const name = editing.name.trim()
    if (!editing.id || !name) return
    onUpdateCategory(editing.id, name)
    setEditing({ id: '', name: '' })
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Category Management</h3>
      </div>

      <div className="category-form">
        <input
          type="text"
          placeholder="New category"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button type="button" className="solid-btn" onClick={handleCreate}>Create</button>
      </div>

      <ul className="category-list">
        {categories.map((item) => (
          <li key={item._id}>
            {editing.id === item._id ? (
              <>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(event) => setEditing((prev) => ({ ...prev, name: event.target.value }))}
                />
                <div className="category-actions">
                  <button type="button" className="solid-btn" onClick={handleUpdate}>Save</button>
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => setEditing({ id: '', name: '' })}
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>{item.name}</p>
                <div className="category-actions">
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => setEditing({ id: item._id, name: item.name })}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete this category?')) {
                        onDeleteCategory(item._id)
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CategoriesManagement