import { useState, useEffect } from 'react';
import {
    Folder,
    FileText,
    Search,
    Plus,
    Trash2,
    Tag,
    Clock,
    ArrowLeft,
    Layout,
    Edit2,
    Check
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../store/useStore';
import { useToast } from '../store/useToastStore';
import { Link } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion'; // Removed unused import

export default function Notes() {
    const { notes, folders, addNote, updateNote, deleteNote, addFolder, updateFolder, deleteFolder } = useStore();
    const { addToast } = useToast();
    const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
    const [selectedNote, setSelectedNote] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
    const [newFolderName, setNewFolderName] = useState('');

    // Select first note on load if available
    useEffect(() => {
        if (!selectedNote && notes.length > 0) {
            setSelectedNote(notes[0].id);
        }
    }, [notes.length]);

    const toggleFolder = (id: string) => {
        if (editingFolderId) return; // Disable selection while editing
        setSelectedFolder(id === selectedFolder ? null : id);
    };

    const handleCreateFolder = () => {
        const name = prompt("Enter folder name:");
        if (name?.trim()) {
            addFolder({
                id: name.toLowerCase().replace(/\s+/g, '-'),
                name: name.trim(),
                type: 'other'
            });
            addToast('Folder created', 'success');
        }
    };

    const handleEditFolder = (id: string, currentName: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingFolderId(id);
        setNewFolderName(currentName);
    };

    const saveFolderEdit = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (newFolderName.trim()) {
            updateFolder(id, { name: newFolderName.trim() });
            addToast('Folder renamed', 'success');
        }
        setEditingFolderId(null);
    };

    const handleDeleteFolder = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Delete this folder? Notes inside will be moved to the first available folder.')) {
            deleteFolder(id);
            if (selectedFolder === id) setSelectedFolder(null);
            addToast('Folder deleted', 'info');
        }
    };

    const handleDeleteNote = (id: string) => {
        if (confirm('Are you sure you want to delete this note?')) {
            deleteNote(id);
            if (activeNoteData?.id === id) {
                const remaining = notes.filter(n => n.id !== id);
                setSelectedNote(remaining.length > 0 ? remaining[0].id : null);
            }
            addToast('Note moved to trash', 'info');
        }
    };

    const handleAddNote = () => {
        const newNote = {
            id: Date.now().toString(),
            title: '',
            content: '',
            folderId: selectedFolder || 'general',
            updated: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
            tags: []
        };
        addNote(newNote);
        setSelectedNote(newNote.id);
        addToast('New note created', 'success');
    };

    const handleUpdateNote = (id: string, field: 'title' | 'content', value: string) => {
        updateNote(id, {
            [field]: value,
            updated: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        });
    };

    const handleAddTag = (id: string) => {
        const tag = prompt("Enter tag name (e.g., 'Physics', 'Important'):");
        if (tag?.trim()) {
            const note = notes.find(n => n.id === id);
            if (note && !note.tags?.includes(tag)) {
                updateNote(id, {
                    tags: [...(note.tags || []), tag.trim()],
                    updated: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                });
                addToast('Tag added', 'success');
            }
        }
    };

    const removeTag = (noteId: string, tagToRemove: string) => {
        const note = notes.find(n => n.id === noteId);
        if (note) {
            updateNote(noteId, {
                tags: note.tags.filter(t => t !== tagToRemove),
                updated: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            });
        }
    };

    const filteredNotes = notes.filter(note => {
        const matchesFolder = selectedFolder ? note.folderId === selectedFolder : true;
        const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.content.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFolder && matchesSearch;
    }).sort((a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime()); // Sort by newest

    const activeNoteData = notes.find(n => n.id === selectedNote);

    return (
        <div className="flex h-[calc(100vh-theme(spacing.8))] gap-6">

            {/* Sidebar - Navigation & Folders */}
            <div className="w-64 flex flex-col bg-card border border-border rounded-2xl overflow-hidden shadow-sm flex-shrink-0">
                <div className="p-4 border-b border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Link to="/" className="p-2 -ml-2 hover:bg-muted rounded-full text-muted-foreground hover:text-foreground transition-colors">
                            <ArrowLeft size={20} />
                        </Link>
                        <h2 className="font-bold text-lg">Library</h2>
                    </div>

                    <button
                        onClick={handleAddNote}
                        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-xl font-medium hover:opacity-90 transition-opacity shadow-sm"
                    >
                        <Plus size={18} />
                        <span>New Note</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-1">
                    <div className="flex items-center justify-between px-3 py-2">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Folders</p>
                        <button onClick={handleCreateFolder} className="text-muted-foreground hover:text-primary transition-colors" title="Add Folder">
                            <Plus size={14} />
                        </button>
                    </div>
                    {folders.map(folder => (
                        <div key={folder.id} className="relative group">
                            <button
                                onClick={() => toggleFolder(folder.id)}
                                className={cn(
                                    "flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-all",
                                    selectedFolder === folder.id
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <Folder size={18} className={folder.type === 'papers' ? "text-blue-500" : "text-amber-500"} />

                                {editingFolderId === folder.id ? (
                                    <input
                                        type="text"
                                        value={newFolderName}
                                        onChange={(e) => setNewFolderName(e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-background border rounded px-1 min-w-0 flex-1 outline-none text-foreground"
                                        autoFocus
                                    />
                                ) : (
                                    <span className="truncate flex-1 text-left">{folder.name}</span>
                                )}

                                {selectedFolder === folder.id && !editingFolderId && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                            </button>

                            {/* Folder Actions */}
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-card shadow-sm rounded-md border border-border p-0.5">
                                {editingFolderId === folder.id ? (
                                    <button onClick={(e) => saveFolderEdit(folder.id, e)} className="p-1 text-green-500 hover:bg-green-50 rounded">
                                        <Check size={12} />
                                    </button>
                                ) : (
                                    <>
                                        <button onClick={(e) => handleEditFolder(folder.id, folder.name, e)} className="p-1 text-muted-foreground hover:text-primary hover:bg-muted rounded">
                                            <Edit2 size={12} />
                                        </button>
                                        <button onClick={(e) => handleDeleteFolder(folder.id, e)} className="p-1 text-muted-foreground hover:text-destructive hover:bg-red-50 rounded">
                                            <Trash2 size={12} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}

                    <div className="my-4 border-t border-border mx-2" />

                    <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quick Links</p>
                    <Link to="/quiz" className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <Layout size={18} />
                        <span>Quiz Mode</span>
                    </Link>

                </div>
            </div>

            {/* Note List Column */}
            <div className="w-80 flex flex-col bg-card border border-border rounded-2xl overflow-hidden shadow-sm flex-shrink-0">
                <div className="p-4 border-b border-border bg-muted/30">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search your notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-background border-none shadow-sm rounded-xl pl-9 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-muted-foreground"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {filteredNotes.length > 0 ? (
                        <div className="divide-y divide-border/50">
                            {filteredNotes.map(note => (
                                <button
                                    key={note.id}
                                    onClick={() => setSelectedNote(note.id)}
                                    className={cn(
                                        "w-full text-left p-4 transition-all hover:bg-muted/50 group relative",
                                        selectedNote === note.id ? "bg-muted/50" : ""
                                    )}
                                >
                                    {selectedNote === note.id && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                                    )}
                                    <h4 className={cn(
                                        "font-semibold text-sm truncate mb-1",
                                        !note.title && "text-muted-foreground italic"
                                    )}>
                                        {note.title || "Untitled Note"}
                                    </h4>
                                    <p className="text-xs text-muted-foreground truncate opacity-80 mb-3 font-normal">
                                        {note.content || "No additional text"}
                                    </p>
                                    <div className="flex items-center justify-between mt-3">
                                        <div className="flex items-center gap-2">
                                            {note.tags && note.tags.length > 0 && (
                                                <span className="text-[10px] px-1.5 py-0.5 bg-background border border-border rounded-md text-muted-foreground font-medium">
                                                    {note.tags[0]}
                                                </span>
                                            )}
                                            {note.tags && note.tags.length > 1 && (
                                                <span className="text-[10px] text-muted-foreground">+{note.tags.length - 1}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-muted-foreground">
                                                {note.updated.split(',')[0]}
                                            </span>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteNote(note.id);
                                                }}
                                                className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0"
                                                title="Delete Note"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-muted-foreground px-8 text-center mt-8">
                            <FileText size={48} className="opacity-20 mb-3" />
                            <p className="font-medium">No notes found</p>
                            <p className="text-xs opacity-70 mt-1">Try a different search or create your first note.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 flex flex-col bg-card border border-border rounded-2xl overflow-hidden shadow-sm relative">
                {activeNoteData ? (
                    <>
                        <div className="p-6 pb-2">
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <input
                                    type="text"
                                    value={activeNoteData.title}
                                    onChange={(e) => handleUpdateNote(activeNoteData.id, 'title', e.target.value)}
                                    className="text-3xl font-bold bg-transparent border-none outline-none placeholder:text-muted-foreground/40 w-full"
                                    placeholder="Untitled Note"
                                />
                                <div className="flex items-center gap-1 flex-shrink-0">
                                    <button
                                        className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors relative group"
                                        title="Last Edited"
                                    >
                                        <Clock size={18} />
                                        <span className="absolute right-0 top-full mt-1 w-max px-2 py-1 bg-popover text-popover-foreground text-xs rounded border border-border shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                            Last edited: {activeNoteData.updated}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                {activeNoteData.tags?.map(tag => (
                                    <div key={tag} className="group flex items-center gap-1.5 text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full transition-colors hover:bg-primary/20">
                                        <Tag size={12} />
                                        {tag}
                                        <button
                                            onClick={() => removeTag(activeNoteData.id, tag)}
                                            className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity ml-0.5"
                                        >
                                            <Trash2 size={10} />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    onClick={() => handleAddTag(activeNoteData.id)}
                                    className="text-xs flex items-center gap-1.5 text-muted-foreground hover:text-primary px-2 py-1 rounded-full hover:bg-muted transition-colors"
                                >
                                    <Plus size={12} /> Add Tag
                                </button>
                            </div>

                            <div className="h-px bg-border w-full" />
                        </div>

                        <div className="flex-1 p-6 pt-2 overflow-y-auto">
                            <textarea
                                className="w-full h-full resize-none bg-transparent border-none outline-none text-base leading-relaxed text-foreground placeholder:text-muted-foreground/30 font-mono"
                                placeholder="Start writing..."
                                value={activeNoteData.content}
                                onChange={(e) => handleUpdateNote(activeNoteData.id, 'content', e.target.value)}
                            />
                        </div>

                        <div className="p-2 text-center text-[10px] text-muted-foreground border-t border-border bg-muted/20">
                            {activeNoteData.content.split(/\s+/).filter(Boolean).length} words • {activeNoteData.content.length} characters
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
                        <div className="w-20 h-20 bg-muted/50 rounded-2xl flex items-center justify-center mb-6">
                            <FileText size={40} className="opacity-40" />
                        </div>
                        <h3 className="text-xl font-semibold text-foreground mb-2">Select a note to view</h3>
                        <p className="text-sm max-w-xs text-center leading-relaxed opacity-80 mb-8">
                            Choose a note from the list on the left, or create a new one to start capturing your ideas.
                        </p>
                        <button
                            onClick={handleAddNote}
                            className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity shadow-sm flex items-center gap-2"
                        >
                            <Plus size={18} />
                            Create New Note
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
