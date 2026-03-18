/**
 * Parses Markdown content and extracts nodes
 * Supports numbered quotes like (1), (2), etc.
 * Extracts images, text blocks, and numbered sections
 */
function parseMarkdownToNodes(markdown) {
  const nodes = [];
  const lines = markdown.split('\n');
  
  let currentNode = null;
  let currentContent = [];
  let nodeNumber = null;
  let imageUrl = null;
  let title = null;
  
  // Pattern to match numbered quotes like (1), (2), etc.
  const numberPattern = /^\((\d+)\)/;
  // Pattern to match images ![alt](url)
  const imagePattern = /!\[([^\]]*)\]\(([^)]+)\)/;
  // Pattern to match headers
  const headerPattern = /^#{1,6}\s+(.+)$/;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check for numbered quote start
    const numberMatch = line.match(numberPattern);
    if (numberMatch) {
      // Save previous node if exists
      if (currentNode) {
        nodes.push({
          number: nodeNumber,
          title: title || `Node ${nodeNumber || nodes.length + 1}`,
          content: currentContent.join('\n').trim(),
          imageUrl: imageUrl,
        });
      }
      
      // Start new node
      nodeNumber = parseInt(numberMatch[1]);
      currentContent = [line];
      imageUrl = null;
      title = null;
      
      // Check if line contains image
      const imgMatch = line.match(imagePattern);
      if (imgMatch) {
        imageUrl = imgMatch[2];
      }
      
      // Extract title from rest of line
      const titleText = line.replace(numberPattern, '').trim();
      if (titleText && !imagePattern.test(titleText)) {
        title = titleText;
      }
      
      currentNode = { number: nodeNumber };
      continue;
    }
    
    // Check for headers
    const headerMatch = line.match(headerPattern);
    if (headerMatch && !currentNode) {
      title = headerMatch[1];
      continue;
    }
    
    // Check for images
    const imgMatch = line.match(imagePattern);
    if (imgMatch && currentNode) {
      imageUrl = imgMatch[2];
      if (!title) {
        title = imgMatch[1] || `Node ${nodeNumber}`;
      }
    }
    
    // Accumulate content
    if (currentNode) {
      currentContent.push(line);
    } else if (line.trim()) {
      // If no numbered quote found, treat as text block
      currentContent.push(line);
    }
  }
  
  // Save last node
  if (currentNode || currentContent.length > 0) {
    nodes.push({
      number: nodeNumber,
      title: title || `Node ${nodeNumber || nodes.length + 1}`,
      content: currentContent.join('\n').trim(),
      imageUrl: imageUrl,
    });
  }
  
  return nodes;
}

/**
 * Updates node numbers in markdown content
 */
function updateNodeNumbers(markdown, numberMap) {
  const lines = markdown.split('\n');
  const numberPattern = /^\((\d+)\)/;
  
  return lines.map(line => {
    const match = line.match(numberPattern);
    if (match) {
      const oldNumber = parseInt(match[1]);
      if (numberMap[oldNumber]) {
        return line.replace(numberPattern, `(${numberMap[oldNumber]})`);
      }
    }
    return line;
  }).join('\n');
}

module.exports = {
  parseMarkdownToNodes,
  updateNodeNumbers,
};

