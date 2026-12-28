import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The development log prints server function arguments, which would include the teacher PIN.
  logging: { serverFunctions: false },
};

export default nextConfig;
