"use client";

import { useState } from "react";
import { Company } from "@/types";

type CompanyFormProps = {
    onSubmit: (companyData: Partial<Company>) => void;
    onCancel: () => void;
  };

export default function CompanyForm({ onSubmit, onCancel }: CompanyFormProps) {
  const [formData, setFormData] = useState<Partial<Company>>({
    name: "",
    domain: "",
  });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    const newErrors: { [key: string]: string } = {};
    if (!formData.name?.trim()) {
      newErrors.name = "Company name is required";
    }
    if (!formData.website?.trim()) {
      newErrors.domain = "Website is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xs font-semibold text-gray-800">Add New Company</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Company Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name || ""}
            onChange={handleChange}
            className={`w-full p-2 border rounded-md ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Enter company name"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Website *</label>
          <input
            type="text"
            name="website"
            value={formData.website || ""}
            onChange={handleChange}
            className="w-full p-2 border rounded-md border-gray-300"
            placeholder="e.g., https://example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Other Domains</label>
          <input
            type="text"
            name="otherDomains"
            value={formData.otherDomains || ""}
            onChange={handleChange}
            className="w-full p-2 border rounded-md border-gray-300"
            placeholder="e.g., example.net, example.org"
          />
        </div>
        <div className="flex space-x-4">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Submit
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
