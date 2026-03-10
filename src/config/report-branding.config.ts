import path from 'path';

export interface ReportBrandingConfig {
  organizationLines: string[];
  footerOfficerName: string;
  footerAccentColor: string;
  assetPaths: {
    headerGovernmentLogo: string;
    headerImssLogo: string;
    headerPatriaImage: string;
    footerCommemorativeImage: string;
  };
}

export const defaultReportBrandingConfig: ReportBrandingConfig = {
  organizationLines: [
    'UNIDAD DE ADMINISTRACION Y FINANZAS',
    'COORDINACION DE RECURSOS HUMANOS',
    'DIVISION DE GESTION DE PERSONAL'
  ],
  footerOfficerName: 'Lic. Jose Luis Acevedo De La Pena',
  footerAccentColor: '#9f1d3a',
  assetPaths: {
    headerGovernmentLogo: path.resolve(
      process.cwd(),
      'assets',
      'report-branding',
      'default',
      'header-gobierno-mexico.png'
    ),
    headerImssLogo: path.resolve(
      process.cwd(),
      'assets',
      'report-branding',
      'default',
      'header-imss-bienestar.png'
    ),
    headerPatriaImage: path.resolve(
      process.cwd(),
      'assets',
      'report-branding',
      'default',
      'header-patria.png'
    ),
    footerCommemorativeImage: path.resolve(
      process.cwd(),
      'assets',
      'report-branding',
      'default',
      'footer-margarita-maza-2026.png'
    )
  }
};
