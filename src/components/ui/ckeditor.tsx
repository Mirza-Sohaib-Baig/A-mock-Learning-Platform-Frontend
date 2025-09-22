'use client'

import { cn } from '@/lib/utils'
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'
import { CKEditor } from '@ckeditor/ckeditor5-react'

interface CKEditorComponentProps {
  value?: string
  onChange?: (data: string) => void
  className?: string
  disabled?: boolean
  placeholder?: string
}

export function CKEditorComponent({
  value = '',
  onChange,
  className,
  disabled = false,
  placeholder = 'Start typing...'
}: CKEditorComponentProps) {
  return (
    <div className={cn('ckeditor-container', className)}>
      <CKEditor
        editor={ClassicEditor as any}
        data={value}
        disabled={disabled}
        config={{
          placeholder,
          toolbar: [
            'heading',
            '|',
            'bold',
            'italic',
            'underline',
            '|',
            'bulletedList',
            'numberedList',
            '|',
            'outdent',
            'indent',
            '|',
            'link',
            'insertImage',
            'blockQuote',
            'insertTable',
            '|',
            'undo',
            'redo'
          ]
        }}
        onChange={(event, editor) => {
          const data = editor.getData()
          onChange?.(data)
        }}
      />
    </div>
  )
}
