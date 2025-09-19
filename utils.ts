import * as path from 'path';
import * as fs from 'fs';
import type { ISCTenantInfo } from "./IscTenantManager.js";

export function getVersion(): string {
    let version = '1.0.0';

    try {
        // Get package.json version
        const packageJsonPath = path.join(path.dirname(import.meta.dirname), 'package.json');


        if (fs.existsSync(packageJsonPath)) {
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            version = packageJson.version || '1.0.0';
        }
    } catch (e) {
        console.error('Failed to read package.json version:', e);
    }
    console.log(`version: ${version}`)
    return version;
}


export function bestMatch(tenants: ISCTenantInfo[], tenantName: string): ISCTenantInfo | undefined {

    let bestMatch: ISCTenantInfo | undefined;
    let bestMatchLength = 0;

    for (const tenant of tenants) {
        // Vérifier si le tenantName de l'objet ou le tenantDisplayName commence par la chaîne de recherche
        const nameMatch = tenant.tenantName.toLowerCase().startsWith(tenantName.toLowerCase());
        const displayNameMatch = tenant.tenantDisplayName.toLowerCase().startsWith(tenantName.toLowerCase());

        if (nameMatch) {
            // Si c'est une meilleure correspondance, on la stocke
            if (tenant.tenantName.length > bestMatchLength) {
                bestMatchLength = tenant.tenantName.length;
                bestMatch = tenant;
            }
        } else if (displayNameMatch) {
            // Si c'est une meilleure correspondance, on la stocke
            if (tenant.tenantDisplayName.length > bestMatchLength) {
                bestMatchLength = tenant.tenantDisplayName.length;
                bestMatch = tenant;
            }
        }
    }
    console.log(bestMatch);
    return bestMatch;
}