import { useState, useRef } from 'react';
import { compressImage, isValidImageType, isValidImageSize } from '@/utils/image';

interface UseImageUploadReturn {
  images: string[];
  uploading: boolean;
  error: string | null;
  addImages: (files: FileList | File[]) => Promise<void>;
  removeImage: (index: number) => void;
  clearImages: () => void;
  setImages: (imgs: string[]) => void;
  reorderImages: (fromIndex: number, toIndex: number) => void;
}

export function useImageUpload(maxImages = 9): UseImageUploadReturn {
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uploadingRef = useRef(false);

  const addImages = async (files: FileList | File[]) => {
    if (uploadingRef.current) return;
    uploadingRef.current = true;
    setUploading(true);
    setError(null);

    const fileArray = Array.from(files);
    const remaining = maxImages - images.length;

    if (fileArray.length > remaining) {
      setError(`最多只能上传 ${maxImages} 张图片，当前还能添加 ${remaining} 张`);
      setUploading(false);
      uploadingRef.current = false;
      return;
    }

    const newImages: string[] = [];

    for (const file of fileArray) {
      if (!isValidImageType(file)) {
        setError(`文件 "${file.name}" 格式不支持，仅支持 JPG、PNG、WebP、GIF`);
        continue;
      }
      if (!isValidImageSize(file)) {
        setError(`文件 "${file.name}" 超过 10MB 限制`);
        continue;
      }
      try {
        const base64 = await compressImage(file);
        newImages.push(base64);
      } catch {
        setError(`文件 "${file.name}" 处理失败`);
      }
    }

    setImages((prev) => [...prev, ...newImages]);
    setUploading(false);
    uploadingRef.current = false;
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const clearImages = () => setImages([]);

  const setAllImages = (imgs: string[]) => setImages(imgs);

  const reorderImages = (fromIndex: number, toIndex: number) => {
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  return { images, uploading, error, addImages, removeImage, clearImages, setImages: setAllImages, reorderImages };
}
