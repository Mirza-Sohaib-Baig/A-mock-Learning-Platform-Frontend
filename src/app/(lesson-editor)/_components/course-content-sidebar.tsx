import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useManifest } from "@/hooks/use-manifest";
import { cn } from "@/lib/utils";
import {
    closestCenter,
    DndContext,
    DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlertTriangle, BookOpen, CirclePlay, Edit2, Eye, FilePen, FolderOpen, LogOut, MoreVertical, MoveLeft, NotebookPen, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useCourseSidebar } from "../_hooks/use-course-sidebar";

// Helper function to get icon for content type
function getContentIcon(type: string) {
  switch (type) {
    case 'lecture':
      return <BookOpen className="size-4" />;
    case 'video':
      return <CirclePlay className="size-4" />;
    case 'quiz':
      return <FilePen className="size-4" />;
    case 'assignment':
      return <NotebookPen className="size-4" />;
    case 'project':
      return <FolderOpen className="size-4" />;
    default:
      return <BookOpen className="size-4" />;
  }
}

interface CourseContentSidebarProps {
  courseId: string;
  onAddModule?: () => void;
  onAddLesson?: (moduleIndex: number) => void;
  onAddFile?: (moduleIndex: number, lessonIndex: number, fileType: string) => void;
  onSelectFile?: (moduleIndex: number, lessonIndex: number, fileIndex: number, file: any) => void;
  onDeleteFile?: (moduleIndex: number, lessonIndex: number, fileIndex: number) => void;
  onDeleteModule?: (moduleIndex: number) => void;
  onDeleteLesson?: (moduleIndex: number, lessonIndex: number) => void;
  selectedFile?: { moduleIndex: number; lessonIndex: number; fileIndex: number } | null;
  placeholderFiles?: any[];
  onUpdateModuleTitle?: (moduleIndex: number, newTitle: string) => void;
  onUpdateLessonTitle?: (moduleIndex: number, lessonIndex: number, newTitle: string) => void;
  moduleWithNewLesson?: number | null;
  lessonWithNewFile?: {moduleIndex: number, lessonIndex: number} | null;
  onUpdateManifest?: (updatedManifest: any) => void;
  onUpdateModuleOrder?: (reorderedModules: any[]) => void;
  onUpdateLessonOrder?: (moduleIndex: number, reorderedLessons: any[]) => void;
  onUpdateFileOrder?: (moduleIndex: number, lessonIndex: number, reorderedFiles: any[]) => void;
}

// Add a custom sensor for click-and-hold
const useClickAndHoldSensor = () => {
  const [isHolding, setIsHolding] = useState(false);
  const holdTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isDraggingRef = useRef(false);

  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
    }
    
    holdTimeoutRef.current = setTimeout(() => {
      setIsHolding(true);
      isDraggingRef.current = true;
    }, 200); // 200ms hold time
  }, []);

  const handleMouseUp = useCallback(() => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    setIsHolding(false);
    isDraggingRef.current = false;
  }, []);

  const handleClick = useCallback((event: React.MouseEvent) => {
    if (isDraggingRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return false;
    }
    return true;
  }, []);

  useEffect(() => {
    return () => {
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current);
      }
    };
  }, []);

  return { handleMouseDown, handleMouseUp, handleClick, isHolding };
};

// Drag handle hooks
const useFileDragHandle = (moduleIndex: number, lessonIndex: number, fileIndex: number, isReorderMode: boolean) => {
  const sortableId = `file-${moduleIndex}-${lessonIndex}-${fileIndex}`;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: sortableId, disabled: !isReorderMode 
  });
  const { handleMouseDown, handleMouseUp, handleClick, isHolding } = useClickAndHoldSensor();
  
  const dragProps = isReorderMode ? {
    ...attributes,
    ...listeners,
    onMouseDown: handleMouseDown,
    onMouseUp: handleMouseUp,
    onClick: handleClick,
  } : {};
  
  return { dragProps, setNodeRef, transform, transition, isDragging: isDragging || isHolding };
};

const useLessonDragHandle = (moduleIndex: number, lessonIndex: number, isReorderMode: boolean) => {
  const sortableId = `lesson-${moduleIndex}-${lessonIndex}`;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: sortableId, disabled: !isReorderMode 
  });
  const { handleMouseDown, handleMouseUp, handleClick, isHolding } = useClickAndHoldSensor();
  
  const dragProps = isReorderMode ? {
    ...attributes,
    ...listeners,
    onMouseDown: handleMouseDown,
    onMouseUp: handleMouseUp,
    onClick: handleClick,
  } : {};
  
  return { dragProps, setNodeRef, transform, transition, isDragging: isDragging || isHolding };
};

const useModuleDragHandle = (moduleIndex: number, isReorderMode: boolean) => {
  const sortableId = `module-${moduleIndex}`;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: sortableId, disabled: !isReorderMode 
  });
  const { handleMouseDown, handleMouseUp, handleClick, isHolding } = useClickAndHoldSensor();
  
  const dragProps = isReorderMode ? {
    ...attributes,
    ...listeners,
    onMouseDown: handleMouseDown,
    onMouseUp: handleMouseUp,
    onClick: handleClick,
  } : {};
  
  return { dragProps, setNodeRef, transform, transition, isDragging: isDragging || isHolding };
};

// FileItem component
const FileItem = React.memo(({ file, fileIndex, moduleIndex, lessonIndex, isReorderMode, selectedFile, onSelectFile, handleDeleteFile }: any) => {
  const { dragProps, setNodeRef, transform, transition, isDragging } = useFileDragHandle(moduleIndex, lessonIndex, fileIndex, isReorderMode);
  
  const handleClick = (e: React.MouseEvent) => {
    if (!isReorderMode) {
      onSelectFile?.(moduleIndex, lessonIndex, fileIndex, file);
    }
  };
  
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      {...dragProps}
      className={cn("flex items-start gap-2 min-h-10 mb-1 px-2 py-1 rounded group", {
        "bg-blue-100 border border-blue-300": !isReorderMode && selectedFile?.moduleIndex === moduleIndex && selectedFile?.lessonIndex === lessonIndex && selectedFile?.fileIndex === fileIndex,
        "hover:bg-gray-100": !isReorderMode && (selectedFile?.moduleIndex !== moduleIndex || selectedFile?.lessonIndex !== lessonIndex || selectedFile?.fileIndex !== fileIndex),
        "cursor-pointer": !isReorderMode,
        "cursor-grab active:cursor-grabbing": isReorderMode,
      })}
      onClick={handleClick}
    >
      <div className="size-5">{getContentIcon(file.type)}</div>
      <div className="text-sm leading-4 flex-1">
        <span className="text-gray-900">{file.title}</span>
      </div>
      {!isReorderMode && (
        <div className="size-5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-red-100 rounded flex items-center justify-center"
             onClick={(e) => { e.stopPropagation(); handleDeleteFile(moduleIndex, lessonIndex, fileIndex, e); }}
             title="Delete file">
          <Trash2 className="size-3 text-red-500" />
        </div>
      )}
    </div>
  );
});

// Custom Chevron component for expand/collapse
const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    className={cn("h-4 w-4 shrink-0 transition-transform duration-200", {
      "rotate-180": isOpen,
    })}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6,9 12,15 18,9" />
  </svg>
);

// LessonItem component
const LessonItem = React.memo(({ lesson, lessonIndex, moduleIndex, isReorderMode, editingLesson, editValue, handleLessonEdit, handleSaveTitle, handleCancelEdit, setEditValue, handleDeleteLesson, onAddFile, onDeleteLesson, onSelectFile, onDeleteFile, selectedFile, handleDeleteFile }: any) => {
  const { dragProps, setNodeRef, transform, transition, isDragging } = useLessonDragHandle(moduleIndex, lessonIndex, isReorderMode);

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }} className={cn("ml-2 mb-1", { "cursor-grab active:cursor-grabbing": isReorderMode })}>
      <AccordionItem key={`${moduleIndex}-${lessonIndex}-${lesson.slug || lesson.title}`} value={lesson.slug || lesson.title}>
        <AccordionTrigger 
          className="flex items-center gap-2 group [&>svg]:hidden hover:bg-gray-50 transition-colors rounded px-2 py-0 hover:no-underline [&:hover]:no-underline" 
          onClick={(e) => {
            if (!isReorderMode) {
              // In normal mode, let accordion handle the click
              return;
            }
            // In reorder mode, only prevent default if clicking on the title area (not the chevron)
            const target = e.target as HTMLElement;
            const isChevronClick = target.closest('[data-chevron]');
            if (!isChevronClick) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          {/* Drag handle area - only apply drag props to the title area */}
          <div 
            className={cn("flex items-center gap-2 flex-1 min-w-0", {
              "cursor-grab active:cursor-grabbing": isReorderMode
            })}
            {...(isReorderMode ? dragProps : {})}
          >
            {editingLesson?.moduleIndex === moduleIndex && editingLesson?.lessonIndex === lessonIndex ? (
              <Input value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTitle(); if (e.key === 'Escape') handleCancelEdit(); }} onBlur={handleSaveTitle} onClick={(e) => e.stopPropagation()} className="h-6 text-sm w-32" autoFocus />
            ) : (
              <span className="flex-1 truncate">{lesson.title}</span>
            )}
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            {onAddFile && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                  <div className="h-6 w-6 p-0 flex items-center justify-center hover:bg-gray-100 rounded cursor-pointer">
                    <Plus className="size-3" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onAddFile(moduleIndex, lessonIndex, 'lecture')}>Add Lecture</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onAddFile(moduleIndex, lessonIndex, 'video')}>Add Video</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onAddFile(moduleIndex, lessonIndex, 'quiz')}>Add Quiz</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onAddFile(moduleIndex, lessonIndex, 'assignment')}>Add Assignment</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <div className="h-6 w-6 p-0 flex items-center justify-center hover:bg-gray-100 rounded cursor-pointer">
                  <MoreVertical className="size-3" />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleLessonEdit(moduleIndex, lessonIndex, lesson); }}>
                    <Edit2 className="h-4 w-4 mr-2" />Rename lesson
                  </DropdownMenuItem>
                  {onDeleteLesson && (
                    <DropdownMenuItem onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteLesson(moduleIndex, lessonIndex, e); }} className="text-red-600 focus:text-red-600">
                      <Trash2 className="h-4 w-4 mr-2" />Delete lesson
                    </DropdownMenuItem>
                  )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {/* Custom chevron that inherits data-state from parent */}
          <div 
            data-chevron
            className="w-4 h-4 flex items-center justify-center [.group[data-state=open]_&>svg]:rotate-180 cursor-pointer hover:bg-gray-200 rounded transition-colors"
          >
            <ChevronIcon isOpen={false} />
          </div>
        </AccordionTrigger>
        <AccordionContent className="pb-2">
          <SortableContext items={lesson.files?.map((_: any, index: number) => `file-${moduleIndex}-${lessonIndex}-${index}`) || []} strategy={verticalListSortingStrategy}>
            {lesson.files && lesson.files.map((file: any, fileIndex: number) => (
              <FileItem key={`${moduleIndex}-${lessonIndex}-${fileIndex}-${file.path || file.title}`} file={file} fileIndex={fileIndex} moduleIndex={moduleIndex} lessonIndex={lessonIndex} isReorderMode={isReorderMode} selectedFile={selectedFile} onSelectFile={onSelectFile} handleDeleteFile={handleDeleteFile} />
            ))}
          </SortableContext>
        </AccordionContent>
      </AccordionItem>
    </div>
  );
});

// ModuleAccordion component
const ModuleAccordion = React.memo(({ module, moduleIndex, openLessons, setOpenLessons, onAddLesson, onAddFile, onSelectFile, onDeleteFile, selectedFile, editingLesson, editValue, handleLessonEdit, handleSaveTitle, handleCancelEdit, setEditValue, handleDeleteLesson, editingModule, handleModuleEdit, onDeleteModule, handleDeleteModule, onDeleteLesson, handleDeleteFile, isReorderMode }: any) => {
  const { dragProps, setNodeRef, transform, transition, isDragging } = useModuleDragHandle(moduleIndex, isReorderMode);

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }} className={cn("mb-1", { "cursor-grab active:cursor-grabbing": isReorderMode })}>
      <AccordionItem key={module.slug || module.title} value={module.slug || module.title}>
        <AccordionTrigger 
          className="flex items-center gap-2 group [&>svg]:hidden hover:bg-gray-50 transition-colors rounded px-2 py-0 hover:no-underline [&:hover]:no-underline" 
          onClick={(e) => {
            if (!isReorderMode) {
              // In normal mode, let accordion handle the click
              return;
            }
            // In reorder mode, only prevent default if clicking on the title area (not the chevron)
            const target = e.target as HTMLElement;
            const isChevronClick = target.closest('[data-chevron]');
            if (!isChevronClick) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          {/* Drag handle area - only apply drag props to the title area */}
          <div 
            className={cn("flex items-center gap-2 flex-1 min-w-0", {
              "cursor-grab active:cursor-grabbing": isReorderMode
            })}
            {...(isReorderMode ? dragProps : {})}
          >
            {editingModule === moduleIndex ? (
              <Input value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTitle(); if (e.key === 'Escape') handleCancelEdit(); }} onBlur={handleSaveTitle} onClick={(e) => e.stopPropagation()} className="h-6 text-sm w-32" autoFocus />
            ) : (
              <span className="flex-1 truncate">{module.title}</span>
            )}
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            {onAddLesson && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                  <div className="h-6 w-6 p-0 flex items-center justify-center hover:bg-gray-100 rounded cursor-pointer">
                    <Plus className="size-3" />
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onAddLesson(moduleIndex)}>Add Lesson</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <div className="h-6 w-6 p-0 flex items-center justify-center hover:bg-gray-100 rounded cursor-pointer">
                  <MoreVertical className="size-3" />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleModuleEdit(moduleIndex, module.title); }}>
                  <Edit2 className="h-4 w-4 mr-2" />Rename module
                </DropdownMenuItem>
                {onDeleteModule && (
                  <DropdownMenuItem onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteModule(moduleIndex, e); }} className="text-red-600 focus:text-red-600">
                    <Trash2 className="h-4 w-4 mr-2" />Delete module
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {/* Custom chevron that inherits data-state from parent */}
          <div 
            data-chevron
            className="w-4 h-4 flex items-center justify-center [.group[data-state=open]_&>svg]:rotate-180 cursor-pointer hover:bg-gray-200 rounded transition-colors"
          >
            <ChevronIcon isOpen={false} />
          </div>
        </AccordionTrigger>
        <AccordionContent className="pb-2">
          <SortableContext items={module.lessons?.map((_: any, index: number) => `lesson-${moduleIndex}-${index}`) || []} strategy={verticalListSortingStrategy}>
            <Accordion type="multiple" value={openLessons.filter((lesson: string) => module.lessons?.some((l: any) => l.slug || l.title === lesson))} onValueChange={(value) => { setOpenLessons(value); }}>
              {module.lessons && module.lessons.map((lesson: any, lessonIndex: number) => (
                <LessonItem key={`${moduleIndex}-${lessonIndex}-${lesson.slug || lesson.title}`} lesson={lesson} lessonIndex={lessonIndex} moduleIndex={moduleIndex} isReorderMode={isReorderMode} editingLesson={editingLesson} editValue={editValue} handleLessonEdit={handleLessonEdit} handleSaveTitle={handleSaveTitle} handleCancelEdit={handleCancelEdit} setEditValue={setEditValue} handleDeleteLesson={handleDeleteLesson} onAddFile={onAddFile} onDeleteLesson={onDeleteLesson} onSelectFile={onSelectFile} onDeleteFile={onDeleteFile} selectedFile={selectedFile} handleDeleteFile={handleDeleteFile} />
              ))}
            </Accordion>
          </SortableContext>
        </AccordionContent>
      </AccordionItem>
    </div>
  );
});

export function CourseContentSidebar({ courseId, onAddModule, onAddLesson, onAddFile, onSelectFile, onDeleteFile, onDeleteModule, onDeleteLesson, selectedFile, placeholderFiles = [], onUpdateModuleTitle, onUpdateLessonTitle, moduleWithNewLesson, lessonWithNewFile, onUpdateManifest, onUpdateModuleOrder, onUpdateLessonOrder, onUpdateFileOrder }: CourseContentSidebarProps) {
  const { isCollapsed, toggleSidebar } = useCourseSidebar();
  const router = useRouter();
  const { data: manifest, isLoading, error } = useManifest(courseId);
  const [openModules, setOpenModules] = useState<string[]>([]);
  const [openLessons, setOpenLessons] = useState<string[]>([]);
  const [editingModule, setEditingModule] = useState<number | null>(null);
  const [editingLesson, setEditingLesson] = useState<{moduleIndex: number, lessonIndex: number} | null>(null);
  const [editValue, setEditValue] = useState("");
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [deleteModuleDialogOpen, setDeleteModuleDialogOpen] = useState(false);
  const [deleteLessonDialogOpen, setDeleteLessonDialogOpen] = useState(false);
  const [deleteFileDialogOpen, setDeleteFileDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{type: 'module' | 'lesson' | 'file'; moduleIndex: number; lessonIndex?: number; fileIndex?: number; title: string;} | null>(null);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (manifest?.modules && !hasInitialized.current) {
      setOpenModules([]);
      setOpenLessons([]);
      hasInitialized.current = true;
    }
  }, [manifest]);

  useEffect(() => {
    if (moduleWithNewLesson !== null && moduleWithNewLesson !== undefined && manifest?.modules && moduleWithNewLesson >= 0) {
      const module = manifest.modules[moduleWithNewLesson];
      if (module && !openModules.includes(module.slug || module.title)) {
        setOpenModules(prev => [...prev, module.slug || module.title]);
      }
    }
  }, [moduleWithNewLesson, manifest, openModules]);

  useEffect(() => {
    if (lessonWithNewFile && manifest?.modules) {
      const module = manifest.modules[lessonWithNewFile.moduleIndex];
      const lesson = module?.lessons?.[lessonWithNewFile.lessonIndex];
      if (lesson && !openLessons.includes(lesson.slug || lesson.title)) {
        setOpenLessons(prev => [...prev, lesson.slug || lesson.title]);
      }
    }
  }, [lessonWithNewFile, manifest, openLessons]);

  const handleModuleValueChange = useCallback((value: string[]) => { setOpenModules(value); }, []);
  const handleLessonValueChange = useCallback((value: string[]) => { setOpenLessons(value); }, []);

  const logOut = () => {
    localStorage.removeItem("access_token");
    router.replace("/signin");
  };

  const handleModuleEdit = (moduleIndex: number, currentTitle: string) => {
    setEditingModule(moduleIndex);
    setEditValue(currentTitle);
  };

  const getLessonDisplayName = (lesson: any, lessonIndex: number) => {
    if (!lesson || !lesson.title) return `Lesson ${lessonIndex + 1}`;
    const isCustomTitle = !lesson.title.match(/^Lesson \d+$/);
    return isCustomTitle ? lesson.title : `Lesson ${lessonIndex + 1}`;
  };

  const handleLessonEdit = (moduleIndex: number, lessonIndex: number, lesson: any) => {
    const displayName = getLessonDisplayName(lesson, lessonIndex);
    setEditingLesson({moduleIndex, lessonIndex});
    setEditValue(displayName);
  };

  const handleSaveTitle = () => {
    if (editingModule !== null && onUpdateModuleTitle) {
      onUpdateModuleTitle(editingModule, editValue);
      setEditingModule(null);
    } else if (editingLesson && onUpdateLessonTitle) {
      onUpdateLessonTitle(editingLesson.moduleIndex, editingLesson.lessonIndex, editValue);
      setEditingLesson(null);
    }
    setEditValue("");
  };

  const handleCancelEdit = () => {
    setEditingModule(null);
    setEditingLesson(null);
    setEditValue("");
  };

  const handleDeleteModule = (moduleIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const module = manifest?.modules[moduleIndex];
    if (module && onDeleteModule) {
      setItemToDelete({ type: 'module', moduleIndex, title: module.title });
      setDeleteModuleDialogOpen(true);
    }
  };

  const handleDeleteLesson = (moduleIndex: number, lessonIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const module = manifest?.modules[moduleIndex];
    const lesson = module?.lessons?.[lessonIndex];
    if (lesson && onDeleteLesson) {
      setItemToDelete({ type: 'lesson', moduleIndex, lessonIndex, title: lesson.title });
      setDeleteLessonDialogOpen(true);
    }
  };

  const handleDeleteFile = (moduleIndex: number, lessonIndex: number, fileIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const module = manifest?.modules[moduleIndex];
    const lesson = module?.lessons?.[lessonIndex];
    const file = lesson?.files?.[fileIndex];
    if (file && onDeleteFile) {
      setItemToDelete({ type: 'file', moduleIndex, lessonIndex, fileIndex, title: file.title });
      setDeleteFileDialogOpen(true);
    }
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    switch (itemToDelete.type) {
      case 'module':
        if (onDeleteModule) onDeleteModule(itemToDelete.moduleIndex);
        break;
      case 'lesson':
        if (onDeleteLesson && itemToDelete.lessonIndex !== undefined) onDeleteLesson(itemToDelete.moduleIndex, itemToDelete.lessonIndex);
        break;
      case 'file':
        if (onDeleteFile && itemToDelete.lessonIndex !== undefined && itemToDelete.fileIndex !== undefined) onDeleteFile(itemToDelete.moduleIndex, itemToDelete.lessonIndex, itemToDelete.fileIndex);
        break;
    }
    setDeleteModuleDialogOpen(false);
    setDeleteLessonDialogOpen(false);
    setDeleteFileDialogOpen(false);
    setItemToDelete(null);
  };

  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  if (isLoading) return <aside className="w-[270px] h-screen bg-gray-100 border-r border-gray-200 sticky top-0"><div className="p-4">Loading course structure...</div></aside>;
  if (error) return <aside className="w-[270px] h-screen bg-gray-100 border-r border-gray-200 sticky top-0"><div className="p-4 text-red-600">Error loading course</div></aside>;

  return (
    <>
      <aside className={cn("w-[270px] h-screen bg-gray-100 transition-all duration-300 ease-in-out text-gray-600 border-r border-gray-200 sticky top-0", { "w-15": isCollapsed })}>
        <div className="flex justify-center items-center">
          <Image src="/images/logo.png" alt="logo" width={140} height={29} className={cn("py-4 px-6 w-full max-w-[200px] mx-auto", { hidden: isCollapsed })} />
          <Image src="/images/icon.png" alt="logo" width={50} height={50} className={cn("size-10 mt-4", { hidden: !isCollapsed })} />
        </div>
        
        <Link href="/admin/courses">
          <Button variant="ghost" className="flex justify-start mt-4 mb-2 text-xs px-4">
            <MoveLeft /> Back to Courses
          </Button>
        </Link>
        
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-blue-600" />
            <span className="font-semibold text-sm">{manifest?.title || 'Course Content'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Button 
              variant={isReorderMode ? "default" : "outline"} 
              size="sm" 
              onClick={() => setIsReorderMode(!isReorderMode)} 
              className="text-xs h-8 w-16"
            >
              {isReorderMode ? "Exit" : "Reorder"}
            </Button>
            {onAddModule && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 w-8 p-0 hover:bg-gray-100"
                  >
                    <Plus className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onAddModule}>Add Module</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
        
        <nav className="flex flex-col gap-0.5 px-4 h-[calc(100vh-220px)] mt-5 overflow-y-auto overflow-x-hidden">
          {manifest?.modules && manifest.modules.length > 0 ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={(event) => { console.log('🎯 Drag started:', event); }} onDragEnd={(event: DragEndEvent) => {
              console.log('🎯 Drag ended:', event);
              const { active, over } = event;
              if (active.id !== over?.id && over) {
                console.log('Processing drag end with:', { active: active.id, over: over.id });
                const activeId = active.id.toString();
                const overId = over.id.toString();
                
                if (activeId.startsWith('module-') && overId.startsWith('module-')) {
                  const activeModuleIndex = parseInt(activeId.split('-')[1]);
                  const overModuleIndex = parseInt(overId.split('-')[1]);
                  if (activeModuleIndex !== overModuleIndex) {
                    const reorderedModules = arrayMove(manifest.modules, activeModuleIndex, overModuleIndex);
                    console.log('Reordered modules:', reorderedModules);
                    onUpdateModuleOrder?.(reorderedModules);
                  }
                } else if (activeId.startsWith('lesson-') && overId.startsWith('lesson-')) {
                  const activeParts = activeId.split('-');
                  const overParts = overId.split('-');
                  const moduleIndex = parseInt(activeParts[1]);
                  const activeLessonIndex = parseInt(activeParts[2]);
                  const overLessonIndex = parseInt(overParts[2]);
                  if (activeLessonIndex !== overLessonIndex) {
                    const module = manifest?.modules[moduleIndex];
                    if (module) {
                      const reorderedLessons = arrayMove(module.lessons, activeLessonIndex, overLessonIndex);
                      console.log('Reordered lessons:', reorderedLessons);
                      onUpdateLessonOrder?.(moduleIndex, reorderedLessons);
                    }
                  }
                } else if (activeId.startsWith('file-') && overId.startsWith('file-')) {
                  const activeParts = activeId.split('-');
                  const overParts = overId.split('-');
                  const moduleIndex = parseInt(activeParts[1]);
                  const lessonIndex = parseInt(activeParts[2]);
                  const activeFileIndex = parseInt(activeParts[3]);
                  const overFileIndex = parseInt(overParts[3]);
                  if (activeFileIndex !== overFileIndex) {
                    const module = manifest?.modules[moduleIndex];
                    const lesson = module?.lessons?.[lessonIndex];
                    if (lesson) {
                      const reorderedFiles = arrayMove(lesson.files, activeFileIndex, overFileIndex);
                      console.log('Reordered files:', reorderedFiles);
                      onUpdateFileOrder?.(moduleIndex, lessonIndex, reorderedFiles);
                    }
                  }
                }
              }
            }}>
              <SortableContext items={manifest.modules.map((_: any, index: number) => `module-${index}`)} strategy={verticalListSortingStrategy}>
                <Accordion type="multiple" value={openModules} onValueChange={handleModuleValueChange}>
                  {manifest.modules.map((module: any, moduleIndex: number) => (
                    <ModuleAccordion key={`module-${module.slug || module.title}`} module={module} moduleIndex={moduleIndex} openLessons={openLessons} setOpenLessons={setOpenLessons} onAddLesson={onAddLesson} onAddFile={onAddFile} onSelectFile={onSelectFile} onDeleteFile={onDeleteFile} selectedFile={selectedFile} editingLesson={editingLesson} editValue={editValue} handleLessonEdit={handleLessonEdit} handleSaveTitle={handleSaveTitle} handleCancelEdit={handleCancelEdit} setEditValue={setEditValue} handleDeleteLesson={handleDeleteLesson} editingModule={editingModule} handleModuleEdit={handleModuleEdit} onDeleteModule={onDeleteModule} handleDeleteModule={handleDeleteModule} onDeleteLesson={onDeleteLesson} handleDeleteFile={handleDeleteFile} isReorderMode={isReorderMode} />
                  ))}
                </Accordion>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Course Content Yet</h3>
              <p className="text-sm text-gray-500 mb-4">This course doesn't have any modules or lessons yet.</p>
              {onAddModule && (
                <Button variant="outline" size="sm" className="mt-4" onClick={onAddModule}>
                  <Plus className="size-3 mr-2" />Create First Module
                </Button>
              )}
              <div className="flex flex-col gap-1 text-xs text-gray-400 mt-3">
                <p>• Modules organize your course content</p>
                <p>• Lessons contain the actual content</p>
                <p>• Files can be text, video, or assignments</p>
              </div>
            </div>
          )}
        </nav>
        
        <div className="px-4">
          <Button variant="ghost" className="w-full justify-start mt-auto" onClick={logOut}>
            <LogOut className="size-4" />
            <span className={cn({ hidden: isCollapsed })}>Logout</span>
          </Button>
        </div>
      </aside>

      <AlertDialog open={deleteModuleDialogOpen} onOpenChange={(open) => { setDeleteModuleDialogOpen(open); if (!open) setItemToDelete(null); }}>
        <AlertDialogContent className="sm:max-w-[425px]">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-semibold text-gray-900">Delete Module</AlertDialogTitle>
                <AlertDialogDescription className="text-gray-600">
                  Are you sure you want to delete <span className="font-medium text-gray-900">{itemToDelete?.title}</span>? This action cannot be undone and will permanently remove the module and all its lessons and files from the course.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel onClick={() => setItemToDelete(null)} className="border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white">Delete Module</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteLessonDialogOpen} onOpenChange={(open) => { setDeleteLessonDialogOpen(open); if (!open) setItemToDelete(null); }}>
        <AlertDialogContent className="sm:max-w-[425px]">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-semibold text-gray-900">Delete Lesson</AlertDialogTitle>
                <AlertDialogDescription className="text-gray-600">
                  Are you sure you want to delete <span className="font-medium text-gray-900">{itemToDelete?.title}</span>? This action cannot be undone and will permanently remove the lesson and all its files from the course.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel onClick={() => setItemToDelete(null)} className="border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white">Delete Lesson</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteFileDialogOpen} onOpenChange={(open) => { setDeleteFileDialogOpen(open); if (!open) setItemToDelete(null); }}>
        <AlertDialogContent className="sm:max-w-[425px]">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-semibold text-gray-900">Delete File</AlertDialogTitle>
                <AlertDialogDescription className="text-gray-600">
                  Are you sure you want to delete <span className="font-medium text-gray-900">{itemToDelete?.title}</span>? This action cannot be undone and will permanently remove the file from the course.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel onClick={() => setItemToDelete(null)} className="border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white">Delete File</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}