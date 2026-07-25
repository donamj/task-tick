import { useState } from 'react'

/**
 * Minimal HTML5 drag-and-drop reordering for a list of ids within a single
 * group. Calls onReorder(newOrderedIds) once a drop completes.
 */
export function useDragReorder(ids, onReorder) {
  const [draggedId, setDraggedId] = useState(null)
  const [overId, setOverId] = useState(null)

  const getRowProps = (id) => ({
    draggable: true,
    onDragStart: () => setDraggedId(id),
    onDragEnter: () => setOverId(id),
    onDragEnd: () => {
      if (draggedId && overId && draggedId !== overId) {
        const next = [...ids]
        const from = next.indexOf(draggedId)
        const to = next.indexOf(overId)
        next.splice(from, 1)
        next.splice(to, 0, draggedId)
        onReorder(next)
      }
      setDraggedId(null)
      setOverId(null)
    },
    onDragOver: (e) => e.preventDefault(),
    'data-dragging': draggedId === id,
    'data-drag-over': overId === id && draggedId !== id
  })

  return { getRowProps }
}
