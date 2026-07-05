import { useState } from 'react';
import { Button } from '../ui';

interface BookFilterProps {
  categories: string[];
  selectedCategory: string | null;
  searchQuery: string;
  onCategoryChange: (category: string | null) => void;
  onSearchChange: (query: string) => void;
}

export function BookFilter({
  categories,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
}: BookFilterProps) {
  const [showFilters, setShowFilters] = useState(true);

  return (
    <div className="mb-8 rounded-lg bg-white p-6 shadow">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Filter Books</h2>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="text-blue-500 hover:text-blue-600"
        >
          {showFilters ? '−' : '+'}
        </button>
      </div>

      {showFilters && (
        <div className="space-y-4">
          {/* Search */}
          <div>
            <label className="mb-2 block text-sm font-semibold">Search</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search books..."
              className="w-full rounded border border-gray-300 px-4 py-2"
            />
          </div>

          {/* Categories */}
          <div>
            <label className="mb-2 block text-sm font-semibold">Categories</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === null ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => onCategoryChange(null)}
              >
                All
              </Button>
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => onCategoryChange(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
