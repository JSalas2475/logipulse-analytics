import { supabase } from './supabase'

export async function getCarriers(empresa_id) {
  if (!empresa_id) return []
  const { data } = await supabase
    .from('carriers')
    .select('*')
    .eq('empresa_id', empresa_id)
    .eq('active', true)
    .order('on_time_pct', { ascending: false })
  return data ?? []
}

export async function getFreightInvoices(empresa_id) {
  if (!empresa_id) return []
  const { data } = await supabase
    .from('freight_invoices')
    .select('*, carriers(name, scac)')
    .eq('empresa_id', empresa_id)
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function getFreightSummary(empresa_id) {
  const invoices = await getFreightInvoices(empresa_id)
  const discrepancies = invoices.filter(i => i.discrepancy_flag)
  const totalBilled = invoices.reduce((s, i) => s + Number(i.billed_amount || 0), 0)
  const totalAudited = invoices.reduce((s, i) => s + Number(i.audited_amount || i.billed_amount || 0), 0)
  return {
    invoiceCount: invoices.length,
    discrepancyCount: discrepancies.length,
    totalBilled,
    totalVariance: totalBilled - totalAudited,
    invoices,
    discrepancies,
  }
}
