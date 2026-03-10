import fs from 'fs/promises';
import path from 'path';
import {
  defaultReportBrandingConfig,
  ReportBrandingConfig
} from '../config/report-branding.config';

export interface ResolvedReportBranding extends ReportBrandingConfig {
  assets: {
    headerGovernmentLogoDataUri: string;
    headerImssLogoDataUri: string;
    headerPatriaImageDataUri: string;
    footerCommemorativeImageDataUri: string;
  };
}

export class ReportBrandingService {
  async getDefaultBranding(): Promise<ResolvedReportBranding> {
    const config = defaultReportBrandingConfig;

    const [
      headerGovernmentLogoDataUri,
      headerImssLogoDataUri,
      headerPatriaImageDataUri,
      footerCommemorativeImageDataUri
    ] = await Promise.all([
      this.toDataUri(config.assetPaths.headerGovernmentLogo),
      this.toDataUri(config.assetPaths.headerImssLogo),
      this.toDataUri(config.assetPaths.headerPatriaImage),
      this.toDataUri(config.assetPaths.footerCommemorativeImage)
    ]);

    return {
      ...config,
      assets: {
        headerGovernmentLogoDataUri,
        headerImssLogoDataUri,
        headerPatriaImageDataUri,
        footerCommemorativeImageDataUri
      }
    };
  }

  private async toDataUri(filePath: string): Promise<string> {
    const extension = path.extname(filePath).toLowerCase();
    const mimeType = extension === '.png' ? 'image/png' : 'application/octet-stream';
    const buffer = await fs.readFile(filePath);
    return `data:${mimeType};base64,${buffer.toString('base64')}`;
  }
}
