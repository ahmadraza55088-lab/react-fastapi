"use client";
import { z } from "zod";
import { useState } from "react";
import { Modal } from "@heroui/react";
import { bookSchema } from "../validations/bookSchema";

import { showToast } from "../toaster/notify";

function AddEdit({ isOpen, onOpenChange, setData, selectedEditBook }) {
  const initialFormData = {
    name: "",
    author: "",
    price: "",
    type: "",
    description: "",
  };

  const [formData, setFormData] = useState(() =>
    selectedEditBook
      ? {
          name: selectedEditBook.name || "",
          author: selectedEditBook.author || "",
          price: selectedEditBook.price ? String(selectedEditBook.price) : "",
          type: selectedEditBook.type || "",
          description: selectedEditBook.description || "",
        }
      : initialFormData,
  );
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = !!selectedEditBook;

  async function handleForm(e) {
    e.preventDefault();

    // Clear previous errors
    setErrors({});

    // Zod validation
    const validation = bookSchema.safeParse(formData);

    if (!validation.success) {
      const tree = z.treeifyError(validation.error);

      const formattedErrors = {};

      Object.keys(tree.properties || {}).forEach((key) => {
        formattedErrors[key] = tree.properties[key].errors[0] || "";
      });

      setErrors(formattedErrors);
      return; // Stop further execution if validation fails
    }

    try {
      setIsSubmitting(true);

      let API_URL;
      if (isEditMode) {
        API_URL = `${import.meta.env.VITE_API_URL}/update/${selectedEditBook.id}`;
      } else {
        API_URL = `${import.meta.env.VITE_API_URL}/create-book`;
      }

      const res = await fetch(API_URL, {
        method: isEditMode ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.detail || "Failed to create book");
      }

      if (result.status_code === 201 || result.status_code === 200) {
        if (isEditMode) {
          setData((prevData) =>
            prevData.map((book) =>
              book.id === result.data.id ? result.data : book,
            ),
          );
        } else {
          setData((prevData) => [...prevData, result.data]);
        }

        // alert(result.message);
        showToast.success(result.message, {
          position: "top-right",
        });

        if (!isEditMode) {
          setFormData(initialFormData);
        }
        setErrors({});
        onOpenChange(false);
      } else {
        showToast.error("Internal server error!", {
          position: "top-right",
        });
      }
    } catch (error) {
      console.error(error);
      showToast.error(error.message || "Something went wrong!", {
        position: "top-right",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function onChangeInput(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Remove field error when user starts correcting it
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  }

  const inputClass = (field) =>
    `w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2 ${
      errors[field]
        ? "border-red-500 focus:border-red-500 focus:ring-red-100"
        : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
    }`;

  const errorMessage = (field) =>
    errors[field] && (
      <p className="mt-1 text-xs font-medium text-red-500">{errors[field]}</p>
    );

  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[460px] rounded-2xl shadow-2xl">
          <Modal.CloseTrigger />

          <Modal.Header className="px-6 pt-6 pb-3">
            <div>
              <Modal.Heading className="text-xl font-bold text-gray-900">
                {isEditMode ? "Edit Book" : "Add New Book"}
              </Modal.Heading>
              <p className="mt-1 text-sm text-gray-500">
                Fill in the details below to add a new book.
              </p>
            </div>
          </Modal.Header>

          <Modal.Body className="px-6 py-4">
            <form className="space-y-4" onSubmit={handleForm} noValidate>
              {/* Book Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Book Name
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter book name"
                  className={inputClass("name")}
                  value={formData.name}
                  onChange={onChangeInput}
                />
                {errorMessage("name")}
              </div>

              {/* Author */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Author
                </label>
                <input
                  type="text"
                  name="author"
                  placeholder="Enter book author"
                  className={inputClass("author")}
                  value={formData.author}
                  onChange={onChangeInput}
                />
                {errorMessage("author")}
              </div>

              {/* Price & Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Price
                  </label>
                  <input
                    type="number"
                    name="price"
                    placeholder="₹ 0.00"
                    min="0"
                    step="0.01"
                    className={inputClass("price")}
                    value={formData.price}
                    onChange={onChangeInput}
                  />
                  {errorMessage("price")}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Book Type
                  </label>
                  <input
                    type="text"
                    name="type"
                    placeholder="e.g. Fiction"
                    className={inputClass("type")}
                    value={formData.type}
                    onChange={onChangeInput}
                  />
                  {errorMessage("type")}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  rows="4"
                  placeholder="Write a short description about the book..."
                  className={`${inputClass("description")} resize-none`}
                  value={formData.description}
                  onChange={onChangeInput}
                />
                {errorMessage("description")}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Saving..."
                    : isEditMode
                      ? "Update Book"
                      : "Add New Book"}
                </button>
              </div>
            </form>
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

export default AddEdit;
