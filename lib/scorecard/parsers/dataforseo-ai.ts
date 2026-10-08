/**
 * Parser for DataForSEO AI visibility data (AI Overview + LLM responses)
 */

export interface ParsedAIVisibility {
  googleAIOverviews: Array<{
    query: string
    mentioned: boolean
    businessesNamed: string[]
  }>
  chatGPTResponses: Array<{
    query: string
    mentioned: boolean
    businessesNamed: string[]
  }>
  llmMentionsCount: number
}

/**
 * Parse Google AI Overview from organic SERP response
 */
export function parseAIOverviewFromSERP(response: any, targetDomain: string): {
  query: string
  mentioned: boolean
  businessesNamed: string[]
} {
  const task = response.tasks?.[0]
  const result = task?.result?.[0]
  
  const keyword = result?.keyword || task?.data?.keyword || ''
  
  if (!result || !result.items) {
    return {
      query: keyword,
      mentioned: false,
      businessesNamed: [],
    }
  }
  
  // Find AI Overview item
  const aiOverview = result.items.find((item: any) => item.type === 'ai_overview')
  
  if (!aiOverview || !aiOverview.items) {
    return {
      query: keyword,
      mentioned: false,
      businessesNamed: [],
    }
  }
  
  // Extract business names from AI Overview
  const businessesNamed: string[] = []
  const text = JSON.stringify(aiOverview).toLowerCase()
  const mentioned = text.includes(targetDomain.toLowerCase())
  
  // Look for local pack references in AI Overview
  aiOverview.items.forEach((item: any) => {
    if (item.type === 'local_pack' && item.items) {
      item.items.forEach((business: any) => {
        if (business.title) {
          businessesNamed.push(business.title)
        }
      })
    }
  })
  
  return {
    query: keyword,
    mentioned,
    businessesNamed: [...new Set(businessesNamed)], // Dedupe
  }
}

/**
 * Parse ChatGPT LLM response
 */
export function parseChatGPTResponse(response: any, targetDomain: string): {
  query: string
  mentioned: boolean
  businessesNamed: string[]
} {
  const task = response.tasks?.[0]
  const result = task?.result?.[0]
  
  const query = task?.data?.prompt || ''
  
  if (!result) {
    return {
      query,
      mentioned: false,
      businessesNamed: [],
    }
  }
  
  const content = result.content || ''
  const contentLower = content.toLowerCase()
  const mentioned = contentLower.includes(targetDomain.toLowerCase())
  
  // Extract business names (this is heuristic; ChatGPT response format may vary)
  const businessesNamed: string[] = []
  
  // Look for patterns like "1. Business Name" or "**Business Name**"
  const patterns = [
    /\d+\.\s+\*\*([^*]+)\*\*/g, // 1. **Business Name**
    /\*\*([^*]+)\*\*\s*\(/g, // **Business Name** (
    /-\s+\*\*([^*]+)\*\*/g, // - **Business Name**
  ]
  
  patterns.forEach(pattern => {
    let match
    while ((match = pattern.exec(content)) !== null) {
      const name = match[1].trim()
      if (name.length > 3 && name.length < 100) {
        businessesNamed.push(name)
      }
    }
  })
  
  return {
    query,
    mentioned,
    businessesNamed: [...new Set(businessesNamed)],
  }
}

/**
 * Parse LLM Mentions database response
 */
export function parseLLMMentions(response: any): number {
  const task = response.tasks?.[0]
  const result = task?.result?.[0]
  
  return result?.total_count ?? 0
}
