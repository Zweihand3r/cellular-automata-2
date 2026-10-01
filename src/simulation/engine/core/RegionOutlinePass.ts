import type { EngineRegionOverlaySettings } from '../engineTypes';
import type { EngineMaterials } from './EngineMaterials';
import type { EngineResources } from './EngineResources';

export type RegionOutlinePresentation = 'fitted' | 'viewport';

export class RegionOutlinePass {
  private readonly resources: EngineResources;
  private readonly materials: EngineMaterials;

  constructor(
    resources: EngineResources,
    materials: EngineMaterials,
  ) {
    this.resources = resources;
    this.materials = materials;
  }

  render(
    settings: EngineRegionOverlaySettings,
    presentation: RegionOutlinePresentation,
  ) {
    if (!settings.visible) {
      return;
    }

    this.materials.regionOutline.uniforms.regionAColor.value.set(
      ...settings.regionAColor,
    );
    this.materials.regionOutline.uniforms.regionBColor.value.set(
      ...settings.regionBColor,
    );
    this.materials.regionOutline.uniforms.useViewportTransform.value =
      presentation === 'viewport' ? 1 : 0;
    this.resources.renderOverlayMaterial(this.materials.regionOutline);
  }
}
