"use client";

import { IMAGE_BASE_URL } from "@/utils/constants";
import { XMarkIcon, ArrowUpTrayIcon } from "@heroicons/react/24/solid";
import Image from "next/image";

export default function UploadIcon({
  id,
  title,
  imageUrl,
  onChange,
  uploading,
  onRemove,
  height = 100,
  width = 100,
}) {
  return (
    <div className="col-span-full w-fit">
      <label
        htmlFor={id}
        className="block text-sm font-medium leading-6 text-gray-900"
      >
        {title}
      </label>
      {uploading ? (
        <label className="block text-sm font-medium text-gray-900 py-20">
          Uploading...
        </label>
      ) : imageUrl ? (
        <div className="relative">
          <div className="absolute top-0 -right-10 z-10">
            <XMarkIcon
              onClick={onRemove}
              className="h-8 w-8 text-black bg-white rounded-full p-1 cursor-pointer"
            />
          </div>
          <div>
            <Image
              src={IMAGE_BASE_URL + imageUrl}
              className="h-50 w-50 shadow-xl"
              width={width}
              height={height}
              alt={imageUrl}
            />
          </div>
        </div>
      ) : (
        <div className="mt-2 flex items-center gap-x-3">
          <ArrowUpTrayIcon
            className="h-12 w-12 text-gray-300"
            aria-hidden="true"
          />
          <div className="mt-4 flex text-sm leading-6 text-gray-600">
            <label
              htmlFor={id}
              className="relative cursor-pointer rounded-md bg-white font-semibold focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500"
            >
              <span>Upload</span>
              <input
                id={id}
                name={id}
                type="file"
                multiple={false}
                className="sr-only"
                onChange={onChange}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
