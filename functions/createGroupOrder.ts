import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

// Generate unique group token
const generateGroupToken = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = 'EG-';
  for (let i = 0; i < 10; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
};

Deno.serve(async (req) => {
  try {
    // Initialize Base44 client
    const base44 = createClientFromRequest(req);
    
    // Allow public access - no authentication required

    // Parse request body
    const body = await req.json();
    const { party_size, reservation_time, menu_version = 'EG-GROUPMENU-V1' } = body;

    // Validate party_size
    if (!party_size || party_size < 7) {
      return Response.json(
        { error: 'party_size must be at least 7' },
        { status: 400 }
      );
    }

    // Validate reservation_time
    if (!reservation_time) {
      return Response.json(
        { error: 'reservation_time is required' },
        { status: 400 }
      );
    }

    // Calculate lock_time (24 hours before reservation)
    const reservationDate = new Date(reservation_time);
    const lockDate = new Date(reservationDate.getTime() - (24 * 60 * 60 * 1000));

    // Generate unique token
    const group_token = generateGroupToken();

    // Create group order
    const groupOrder = await base44.asServiceRole.entities.group_orders.create({
      group_token,
      status: 'OPEN',
      party_size,
      reservation_time: reservationDate.toISOString(),
      lock_time: lockDate.toISOString(),
      restaurant_name: 'El Gaucho',
      menu_version
    });

    // Create empty person slots
    const peoplePromises = [];
    for (let i = 1; i <= party_size; i++) {
      peoplePromises.push(
        base44.asServiceRole.entities.group_order_people.create({
          group_order_id: groupOrder.id,
          person_index: i,
          name: null,
          email: null,
          starter: null,
          main: null,
          doneness: null,
          sides: [],
          sauce: null,
          dessert: null,
          diet_flags: [],
          allergies_text: null,
          notes: null
        })
      );
    }
    await Promise.all(peoplePromises);

    // Create audit log entry
    await base44.asServiceRole.entities.audit_log.create({
      group_order_id: groupOrder.id,
      person_index: null,
      action: 'CREATE',
      payload_before: null,
      payload_after: {
        group_token,
        party_size,
        reservation_time,
        lock_time: lockDate.toISOString()
      },
      timestamp: new Date().toISOString()
    });

    // Return response
    return Response.json({
      group_token,
      url: `https://el-gaucho-groepsbestellingen-portal-609859c5.base44.app/GroupOrderEditor?token=${group_token}`,
      lock_time: lockDate.toISOString(),
      status: 'OPEN',
      party_size
    });

  } catch (error) {
    console.error('Error creating group order:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
});