

import type { UserRole } from '@/hooks/use-role';

/**
 * Defines the permissions for each role.
 * The paths are the prefixes for the routes.
 */
const permissions: Record<UserRole, string[]> = {
  'Owner': [
    '/dashboard',
    '/accounts',
    '/contracts',
    '/automation-templates',
    '/notification-settings',
    '/settings',
    '/profile',
    '/support',
    '/notifications',
    '/ai-assistant',
    '/asset-library',
    '/demo-submissions',
  ],
  'Admin': [
    '/dashboard',
    '/accounts',
    '/contracts',
    '/automation-templates',
    '/notification-settings',
    '/settings',
    '/profile',
    '/support',
    '/notifications',
    '/ai-assistant',
    '/asset-library',
    '/demo-submissions',
  ],
  'Team Owner': [
    '/dashboard',
    '/accounts',
    '/contracts',
    '/settings',
    '/profile',
    '/support',
    '/notifications',
    '/ai-assistant',
    '/demo-submissions',
  ],
  'Team Admin': [
    '/dashboard',
    '/accounts',
    '/contracts',
    '/settings',
    '/profile',
    '/support',
    '/notifications',
    '/ai-assistant',
    '/demo-submissions',
  ],
  'Customer Admin': [
    '/dashboard',
    '/campaigns',
    '/agents',
    '/automation-flows',
    '/reusable-flows',
    '/prospects',
    '/identified-visitors',
    '/demo-submissions',
    '/templates',
    '/visitors',
    '/profile',
    '/settings',
    '/support',
    '/notifications',
    '/ai-assistant',
  ],
  'Customer User': [
    '/dashboard',
    '/campaigns',
    '/agents',
    '/automation-flows',
    '/reusable-flows',
    '/prospects',
    '/identified-visitors',
    '/demo-submissions',
    '/templates',
    '/visitors',
    '/profile',
    '/support',
    '/notifications',
    '/ai-assistant',
  ],
};

const adminOnlyPaths: string[] = [
    // These are now top-level
];

const teamAdminPaths = [
    '/settings/billing',
    '/settings/users',
];

const customerAdminPaths = [
    '/settings/billing',
    '/settings/users',
    '/settings/integrations',
    '/settings/email',
]


export const checkPermission = (path: string, role: UserRole): boolean => {
    if (!role) return false;

    let allowedPaths = permissions[role] || [];
    
    if (role === 'Owner' || role === 'Admin') {
        allowedPaths = [...allowedPaths, ...adminOnlyPaths, ...teamAdminPaths, ...customerAdminPaths];
    } else if (role === 'Team Owner' || role === 'Team Admin') {
         allowedPaths = [...allowedPaths, ...teamAdminPaths, '/settings/integrations'];
    } else if (role === 'Customer Admin') {
         allowedPaths = [...allowedPaths, ...customerAdminPaths];
    } else if (role === 'Customer User') {
        // Customer Users can now see integrations
        allowedPaths = [...allowedPaths, '/settings/integrations'];
    }
    
    // For all roles, it's a direct check against their allowed path prefixes.
    return allowedPaths.some(allowedPath => {
        if (path === allowedPath) return true;
        // Check for child routes (e.g., /settings/users should be allowed if /settings is)
        if (path.startsWith(`${allowedPath}/`)) return true;
        return false;
    });
};
