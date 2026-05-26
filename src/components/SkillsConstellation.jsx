import React, { useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { useTheme } from '../context/ThemeContext';
import { useInView } from 'react-intersection-observer';

const skillsData = {
  nodes: [
    // Categories
    { id: 'Frontend', group: 0, level: 0, isCategory: true },
    { id: 'Backend', group: 1, level: 0, isCategory: true },
    { id: 'AI/ML', group: 2, level: 0, isCategory: true },
    { id: 'DevOps', group: 3, level: 0, isCategory: true },
    // Skills
    { id: 'React', group: 0, level: 95 },
    { id: 'JavaScript', group: 0, level: 90 },
    { id: 'Three.js', group: 0, level: 75 },
    { id: 'Node.js', group: 1, level: 88 },
    { id: 'Python', group: 1, level: 85 },
    { id: 'SQL', group: 1, level: 80 },
    { id: 'PyTorch', group: 2, level: 82 },
    { id: 'LangChain', group: 2, level: 78 },
    { id: 'Docker', group: 3, level: 80 },
    { id: 'GCP', group: 3, level: 70 },
  ],
  links: [
    { source: 'Frontend', target: 'React' },
    { source: 'Frontend', target: 'JavaScript' },
    { source: 'Frontend', target: 'Three.js' },
    { source: 'Backend', target: 'Node.js' },
    { source: 'Backend', target: 'Python' },
    { source: 'Backend', target: 'SQL' },
    { source: 'AI/ML', target: 'PyTorch' },
    { source: 'AI/ML', target: 'LangChain' },
    { source: 'AI/ML', target: 'Python' },
    { source: 'DevOps', target: 'Docker' },
    { source: 'DevOps', target: 'GCP' },
    { source: 'React', target: 'Node.js' },
  ]
};

const SkillsConstellation = () => {
  const { ref: viewRef, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const svgRef = useRef();
  const { theme } = useTheme();

  const colors = useMemo(() => ({
    line: 'rgba(148, 0, 211, 0.3)', // purple
    text: 'var(--color-text-secondary)',
    node: 'var(--neon-cyan)',
    category: 'var(--neon-purple)',
  }), [theme]);

  useEffect(() => {
    if (!inView) return;

    const width = svgRef.current.parentElement.clientWidth;
    const height = svgRef.current.parentElement.clientHeight;

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', [-width / 2, -height / 2, width, height]);

    svg.selectAll("*").remove(); // Clear previous render

    const simulation = d3.forceSimulation(skillsData.nodes)
      .force('link', d3.forceLink(skillsData.links).id(d => d.id).distance(d => d.source.isCategory ? 80 : 50))
      .force('charge', d3.forceManyBody().strength(d => d.isCategory ? -800 : -200))
      .force('center', d3.forceCenter(0, 0))
      .force('x', d3.forceX())
      .force('y', d3.forceY());

    const link = svg.append('g')
      .attr('stroke', colors.line)
      .attr('stroke-width', 1)
      .selectAll('line')
      .data(skillsData.links)
      .join('line');

    const node = svg.append('g')
      .selectAll('g')
      .data(skillsData.nodes)
      .join('g')
      .call(drag(simulation));

    const tooltip = d3.select('body').append('div')
      .attr('class', 'skills-tooltip')
      .style('position', 'absolute')
      .style('visibility', 'hidden')
      .style('padding', '8px 12px')
      .style('background', 'rgba(10, 10, 10, 0.8)')
      .style('border', '1px solid var(--neon-purple)')
      .style('border-radius', '8px')
      .style('color', 'white')
      .style('font-family', 'monospace')
      .style('font-size', '12px')
      .style('backdrop-filter', 'blur(5px)');

    node.append('circle')
      .attr('r', d => d.isCategory ? 12 : 5 + d.level * 0.08)
      .attr('fill', d => d.isCategory ? colors.category : colors.node)
      .style('filter', d => `drop-shadow(0 0 ${d.isCategory ? 6 : 3}px ${d.isCategory ? colors.category : colors.node})`)
      .on('mouseover', (event, d) => {
        if (!d.isCategory) {
          tooltip.style('visibility', 'visible').html(`${d.id}: <strong>${d.level}%</strong>`);
        }
      })
      .on('mousemove', (event) => {
        tooltip.style('top', (event.pageY - 10) + 'px').style('left', (event.pageX + 10) + 'px');
      })
      .on('mouseout', () => {
        tooltip.style('visibility', 'hidden');
      });

    node.append('text')
      .text(d => d.id)
      .attr('x', 15)
      .attr('y', 5)
      .attr('fill', colors.text)
      .style('font-size', '12px')
      .style('font-family', 'monospace')
      .style('pointer-events', 'none');

    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);
      node
        .attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Cleanup on unmount
    return () => {
      simulation.stop();
      tooltip.remove();
    };

  }, [inView, colors]);

  const drag = simulation => {
    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }
    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }
    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }
    return d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);
  };

  return <div ref={viewRef} className="w-full h-full"><svg ref={svgRef}></svg></div>;
};

export default SkillsConstellation;
