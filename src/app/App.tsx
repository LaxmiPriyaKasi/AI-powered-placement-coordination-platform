import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { LandingPage } from '@/app/components/landing-page';
import { JobMarketResearchUpload } from '@/app/components/job-market-research-upload';
import { JobMarketResearchReport } from '@/app/components/job-market-research-report';
import { TriggerEventsFilters } from '@/app/components/trigger-events-filters';
import { TriggerEventsReport } from '@/app/components/trigger-events-report';
import { StudentJobMatchingUpload } from '@/app/components/student-job-matching-upload';
import { StudentJobMatchingJD } from '@/app/components/student-job-matching-jd';
import { StudentJobMatchingResults } from '@/app/components/student-job-matching-results';

const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/job-market-research",
    element: <JobMarketResearchUpload />,
  },
  {
    path: "/job-market-research/report",
    element: <JobMarketResearchReport />,
  },
  {
    path: "/trigger-events",
    element: <TriggerEventsFilters />,
  },
  {
    path: "/trigger-events/report",
    element: <TriggerEventsReport />,
  },
  {
    path: "/student-job-matching",
    element: <StudentJobMatchingUpload />,
  },
  {
    path: "/student-job-matching/upload-jd",
    element: <StudentJobMatchingJD />,
  },
  {
    path: "/student-job-matching/results",
    element: <StudentJobMatchingResults />,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
