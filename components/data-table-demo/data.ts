import { User } from "./schema";

// Generate sample data
export const generateSampleData = (count: number): User[] => {
  const roles = ["Admin", "User", "Manager", "Developer"];
  const statuses: User["status"][] = ["active", "inactive", "pending"];

  return Array.from({ length: count }, (_, i) => ({
    id: `user-${i + 1}`,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: roles[Math.floor(Math.random() * roles.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    createdAt: new Date(
      Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)
    ).toISOString(),
  }));
};

// Mock API function
export const fetchUsers = async (queryString: string) => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  const allData = generateSampleData(100);

  // If no query string provided (client-side mode), return all data
  if (!queryString) {
    return {
      data: allData,
      pagination: {
        currentPage: 1,
        pageSize: allData.length,
        totalItems: allData.length,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    };
  }

  // Parse query string
  const params = new URLSearchParams(queryString);
  const page = parseInt(params.get("page") || "1");
  const pageSize = parseInt(params.get("pageSize") || "10");
  const searchTerms = params.get("searchTerms") || "";
  const sortBy = params.get("sortBy") || "";
  const sortOrder = params.get("sortOrder") || "asc";

  // Filter data
  let filteredData = allData;
  if (searchTerms) {
    filteredData = allData.filter(
      (user) =>
        user.name.toLowerCase().includes(searchTerms.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerms.toLowerCase())
    );
  }

  // Sort data
  if (sortBy) {
    filteredData.sort((a, b) => {
      const aValue = a[sortBy as keyof User];
      const bValue = b[sortBy as keyof User];

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }

  // Paginate data
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  return {
    data: paginatedData,
    pagination: {
      currentPage: page,
      pageSize: pageSize,
      totalItems: filteredData.length,
      totalPages: Math.ceil(filteredData.length / pageSize),
      hasNextPage: endIndex < filteredData.length,
      hasPrevPage: page > 1,
    },
  };
};
