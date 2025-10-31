'use client';

import { useEffect, useState } from 'react';
import { FeaturedProjectsCarousel } from '@/app/components/FeaturedProjectsCarousel';
import { getApiBaseUrl } from '@/lib/api';

interface FeaturedProjectsWrapperProps {
  className?: string;
}

export function FeaturedProjectsWrapper({ className = '' }: FeaturedProjectsWrapperProps) {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch(`${getApiBaseUrl()}/api/featured-projects?limit=6`);
        if (res.ok) {
          const data = await res.json();
          setProjects(data.projects || []);
        }
      } catch (error) {
        console.error('Error fetching featured projects:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProjects();
  }, []);

  if (isLoading) {
    return (
      <div className={`mb-12 ${className}`}>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Projects</h2>
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return null;
  }

  return (
    <div className={`mb-12 ${className}`}>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Projects</h2>
      <FeaturedProjectsCarousel projects={projects} autoRotate={true} autoRotateInterval={6000} />
    </div>
  );
}

