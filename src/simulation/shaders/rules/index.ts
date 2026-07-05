import type { RuleNeighborhoodId } from '../../rules/ruleNeighborhood';
import { moore24RuleStepFragmentShader } from './moore24Fragment';
import { moore8RuleStepFragmentShader } from './moore8Fragment';
import { vonNeumann12RuleStepFragmentShader } from './vonNeumann12Fragment';
import { vonNeumann4RuleStepFragmentShader } from './vonNeumann4Fragment';

export function getRuleStepFragmentShader(neighborhoodId: RuleNeighborhoodId) {
  switch (neighborhoodId) {
    case 'moore24':
      return moore24RuleStepFragmentShader;
    case 'von-neumann12':
      return vonNeumann12RuleStepFragmentShader;
    case 'von-neumann4':
      return vonNeumann4RuleStepFragmentShader;
    case 'moore8':
    default:
      return moore8RuleStepFragmentShader;
  }
}
