import { OrgChartPosition } from '../types';

export function buildHierarchy(people: OrgChartPosition[]): OrgChartPosition[] {
  console.log('Building hierarchy for people:', people);
  
  if (!people || !Array.isArray(people) || people.length === 0) {
    console.warn('buildHierarchy called with empty or invalid people array');
    return [];
  }
  
  // Debug: Log the first few people to verify structure
  console.log('First few people in buildHierarchy:', people.slice(0, 3));

  const personMap = new Map<string, OrgChartPosition>();
  const rootNodes: OrgChartPosition[] = [];

  // First pass: create all nodes
  people.forEach(person => {
    if (!person || !person.id) {
      console.warn('Invalid person data:', person);
      return;
    }
    
    personMap.set(person.id, {
      ...person,
      children: [],
      level: 0
    });  });

  // Second pass: build the hierarchy
  // Track which nodes have been added as children to guard against circular refs
  const addedAsChild = new Set<string>();
  people.forEach(person => {
    if (!person) return;

    const node = personMap.get(person.id);
    if (!node) {
      console.warn(`Node not found for id: ${person.id}`);
      return;
    }

    if (person.managerId && person.managerId !== '') {
      const manager = personMap.get(person.managerId);
      if (manager && !addedAsChild.has(person.id)) {
        manager.children.push(node);
        addedAsChild.add(person.id);
        node.level = (manager.level || 0) + 1;
      } else if (!manager) {
        console.warn(`Manager not found for id: ${person.managerId}`);
        rootNodes.push(node);
      }
    } else {
      // No manager or empty managerId, this is a root node
      rootNodes.push(node);
    }
  });

  console.log(`Found ${rootNodes.length} root nodes`);
  
  // Sort children by name
  const sortChildren = (node: OrgChartPosition) => {
    if (!node.children) {
      node.children = [];
      return;
    }
    
    node.children.sort((a, b) => (a.fullName || '').localeCompare(b.fullName || ''));
    node.children.forEach(sortChildren);
  };

  rootNodes.forEach(sortChildren);
  
  const sortedRoots = [...rootNodes].sort((a, b) => 
    (a.fullName || '').localeCompare(b.fullName || '')
  );
  
  console.log('Final root nodes:', sortedRoots);
  return sortedRoots;
}

export function buildFilteredHierarchy(allPeople: OrgChartPosition[], matchingPeople: OrgChartPosition[]): OrgChartPosition[] {
  const matchingIds = new Set(matchingPeople.map(p => p.id));
  
  // Find all people who should be included in the filtered hierarchy
  // This includes matching people and their organizational path (managers up to root)
  const includeInHierarchy = new Set<string>();
  
  // Add all matching people
  matchingPeople.forEach(person => {
    includeInHierarchy.add(person.id);
  });
  
  // Add all managers in the path to root for each matching person
  // Guard against circular manager references (A → B → A) which would cause an infinite loop
  matchingPeople.forEach(person => {
    let currentPerson = person;
    const visited = new Set<string>([person.id]);
    while (currentPerson.managerId) {
      if (visited.has(currentPerson.managerId)) break; // cycle detected
      visited.add(currentPerson.managerId);
      includeInHierarchy.add(currentPerson.managerId);
      currentPerson = allPeople.find(p => p.id === currentPerson.managerId)!;
      if (!currentPerson) break;
    }
  });
  
  // Filter people to only those that should be included
  const filteredPeople = allPeople.filter(person => includeInHierarchy.has(person.id));
  
  // Build hierarchy with filtered people
  const personMap = new Map<string, OrgChartPosition>();
  const rootNodes: OrgChartPosition[] = [];

  // Create nodes
  filteredPeople.forEach(person => {
    personMap.set(person.id, {
      ...person,
      children: [],
      level: 0
    });
  });

  // Build hierarchy
  filteredPeople.forEach(person => {
    const node = personMap.get(person.id)!;
    
    if (person.managerId && personMap.has(person.managerId)) {
      const manager = personMap.get(person.managerId)!;
      manager.children.push(node);
      node.level = manager.level + 1;
    } else {
      rootNodes.push(node);
    }
  });

  // Sort children by name
  const sortChildren = (node: OrgChartPosition) => {
    node.children.sort((a, b) => a.fullName.localeCompare(b.fullName));
    node.children.forEach(sortChildren);
  };

  rootNodes.forEach(sortChildren);
  return rootNodes.sort((a, b) => a.fullName.localeCompare(b.fullName));
}

export function flattenHierarchy(nodes: OrgChartPosition[]): OrgChartPosition[] {
  const result: OrgChartPosition[] = [];
  
  const traverse = (node: OrgChartPosition) => {
    result.push(node);
    node.children.forEach(traverse);
  };
  
  nodes.forEach(traverse);
  return result;
}

export function findNodePath(nodes: OrgChartPosition[], targetId: string): OrgChartPosition[] {
  const path: OrgChartPosition[] = [];
  
  const findPath = (node: OrgChartPosition): boolean => {
    path.push(node);
    
    if (node.id === targetId) {
      return true;
    }
    
    for (const child of node.children) {
      if (findPath(child)) {
        return true;
      }
    }
    
    path.pop();
    return false;
  };
  
  for (const node of nodes) {
    if (findPath(node)) {
      return path;
    }
  }
  
  return [];
}