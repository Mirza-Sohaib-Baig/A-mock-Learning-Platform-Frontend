import { useCallback, useRef, useState } from "react"

export interface FileWithPreview extends File {
  id: string
  preview: string
}

export interface FileUploadOptions {
  accept?: string
  maxSize?: number
  multiple?: boolean
  maxFiles?: number
  initialFiles?: Array<{
    name: string
    size: number
    type: string
    url: string
    id: string
  }>
}

export interface FileUploadReturn {
  files: FileWithPreview[]
  isDragging: boolean
  errors: string[]
  handleDragEnter: (e: React.DragEvent) => void
  handleDragLeave: (e: React.DragEvent) => void
  handleDragOver: (e: React.DragEvent) => void
  handleDrop: (e: React.DragEvent) => void
  openFileDialog: () => void
  removeFile: (id: string) => void
  getInputProps: () => React.InputHTMLAttributes<HTMLInputElement>
}

export const useFileUpload = (options: FileUploadOptions = {}): FileUploadReturn => {
  const {
    accept = "*",
    maxSize = 5 * 1024 * 1024, // 5MB default
    multiple = false,
    maxFiles = 10,
    initialFiles = [],
  } = options

  const [files, setFiles] = useState<FileWithPreview[]>(() => {
    // Convert initial files to FileWithPreview format
    return initialFiles.map((file) => ({
      name: file.name,
      size: file.size,
      type: file.type,
      id: file.id,
      preview: file.url,
    } as FileWithPreview))
  })
  
  const [isDragging, setIsDragging] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragCounterRef = useRef(0)

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    if (accept !== "*" && !file.type.match(accept.replace(/,/g, "|"))) {
      return `File type ${file.type} is not allowed. Accepted types: ${accept}`
    }

    // Check file size
    if (file.size > maxSize) {
      const maxSizeMB = Math.round(maxSize / (1024 * 1024))
      return `File size ${Math.round(file.size / (1024 * 1024))}MB exceeds maximum size of ${maxSizeMB}MB`
    }

    return null
  }, [accept, maxSize])

  const addFiles = useCallback((newFiles: File[]) => {
    const validFiles: FileWithPreview[] = []
    const newErrors: string[] = []

    // Check if adding these files would exceed maxFiles
    if (files.length + newFiles.length > maxFiles) {
      newErrors.push(`Maximum ${maxFiles} files allowed`)
    }

    newFiles.forEach((file) => {
      const error = validateFile(file)
      if (error) {
        newErrors.push(`${file.name}: ${error}`)
        return
      }

      // Create file preview
      const fileWithPreview: FileWithPreview = Object.assign(file, {
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        preview: URL.createObjectURL(file),
      })

      validFiles.push(fileWithPreview)
    })

    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    setFiles(prev => [...prev, ...validFiles])
    setErrors([])
  }, [files.length, maxFiles, validateFile])

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current++
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounterRef.current--
    if (dragCounterRef.current === 0) {
      setIsDragging(false)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    dragCounterRef.current = 0

    const droppedFiles = Array.from(e.dataTransfer.files)
    if (droppedFiles.length > 0) {
      addFiles(droppedFiles)
    }
  }, [addFiles])

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const fileToRemove = prev.find(file => file.id === id)
      if (fileToRemove) {
        // Revoke the object URL to free memory
        URL.revokeObjectURL(fileToRemove.preview)
      }
      return prev.filter(file => file.id !== id)
    })
  }, [])

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length > 0) {
      addFiles(selectedFiles)
    }
    // Reset input value to allow selecting the same file again
    e.target.value = ""
  }, [addFiles])

  const getInputProps = useCallback(() => ({
    ref: fileInputRef,
    type: "file",
    accept,
    multiple,
    onChange: handleFileInputChange,
    style: { display: "none" },
  }), [accept, multiple, handleFileInputChange])

  return {
    files,
    isDragging,
    errors,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    openFileDialog,
    removeFile,
    getInputProps,
  }
}