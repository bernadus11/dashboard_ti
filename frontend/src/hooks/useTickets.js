import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTickets = useCallback(async () => {
    if (!supabase) {
      setError('Supabase credentials are missing. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your frontend .env file.');
      setTickets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) setError(error.message);
    else setTickets(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    fetchTickets();

    // Realtime subscription
    const channel = supabase
      .channel('tickets-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, fetchTickets)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [fetchTickets]);

  const addTicket = async (ticketData) => {
    if (!supabase) throw new Error('Supabase credentials are missing.');
    const { error } = await supabase.from('tickets').insert([ticketData]);
    if (error) throw new Error(error.message);
    await fetchTickets();
  };

  const updateTicket = async (id, updates) => {
    if (!supabase) throw new Error('Supabase credentials are missing.');
    const { error } = await supabase.from('tickets').update(updates).eq('id', id);
    if (error) throw new Error(error.message);
    await fetchTickets();
  };

  const deleteTicket = async (id) => {
    if (!supabase) throw new Error('Supabase credentials are missing.');
    const { error } = await supabase.from('tickets').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await fetchTickets();
  };

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'Open').length,
    inProgress: tickets.filter(t => t.status === 'In Progress').length,
    highPriority: tickets.filter(t => t.priority === 'High').length,
  };

  return { tickets, loading, error, stats, addTicket, updateTicket, deleteTicket, refetch: fetchTickets };
}
