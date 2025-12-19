import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

// Menu configuration for validation
const STEAK_ITEMS = ['ribeye_300', 'ribeye_400', 'tenderloin_200', 'entrecote_300'];

Deno.serve(async (req) => {
  try {
    // Parse request body to get token, personIndex, and data
    const body = await req.json();
    const { token, personIndex, data } = body;

    if (!token || !personIndex) {
      return Response.json(
        { error: 'Invalid request parameters' },
        { status: 400 }
      );
    }

    // Extract person data from the data object
    const { name, email, starter, main, doneness, sides, sauce, dessert, diet_flags, allergies_text, notes } = data;

    // Initialize Base44 client
    const base44 = createClientFromRequest(req);

    // Load group order
    const groupOrders = await base44.asServiceRole.entities.group_orders.filter({
      group_token: token
    });

    if (!groupOrders || groupOrders.length === 0) {
      return Response.json(
        { error: 'Groepsbestelling niet gevonden' },
        { status: 404 }
      );
    }

    const groupOrder = groupOrders[0];

    // Check if locked
    const now = new Date();
    const lockTime = new Date(groupOrder.lock_time);
    const isLocked = now >= lockTime || groupOrder.status === 'LOCKED';

    if (isLocked) {
      return Response.json(
        { error: 'Deze groep is vergrendeld. Wijzigingen alleen via het restaurant.' },
        { status: 423 }
      );
    }

    // Validate required fields
    if (!name || !name.trim()) {
      return Response.json(
        { error: 'Vul je naam in.' },
        { status: 400 }
      );
    }

    if (!main) {
      return Response.json(
        { error: 'Kies een hoofdgerecht.' },
        { status: 400 }
      );
    }

    // Validate doneness if main is steak
    if (STEAK_ITEMS.includes(main) && !doneness) {
      return Response.json(
        { error: 'Kies een bereidingswijze voor je biefstuk.' },
        { status: 400 }
      );
    }

    // Validate sides max 2
    if (sides && sides.length > 2) {
      return Response.json(
        { error: 'Maximaal 2 bijgerechten toegestaan.' },
        { status: 400 }
      );
    }

    // Load existing person record
    const people = await base44.asServiceRole.entities.group_order_people.filter({
      group_order_id: groupOrder.id,
      person_index: personIndex
    });

    if (!people || people.length === 0) {
      return Response.json(
        { error: 'Person slot not found' },
        { status: 404 }
      );
    }

    const person = people[0];
    const payloadBefore = { ...person };

    // Update person record
    const updatedPerson = await base44.asServiceRole.entities.group_order_people.update(person.id, {
      name: name.trim(),
      email: email || null,
      starter: starter || null,
      main,
      doneness: doneness || null,
      sides: sides || [],
      sauce: sauce || null,
      dessert: dessert || null,
      diet_flags: diet_flags || [],
      allergies_text: allergies_text || null,
      notes: notes || null
    });

    // Create audit log
    await base44.asServiceRole.entities.audit_log.create({
      group_order_id: groupOrder.id,
      person_index: personIndex,
      action: 'UPDATE',
      payload_before: payloadBefore,
      payload_after: updatedPerson,
      timestamp: new Date().toISOString()
    });

    // Recalculate progress
    const allPeople = await base44.asServiceRole.entities.group_order_people.filter({
      group_order_id: groupOrder.id
    });
    const filled = allPeople.filter(p => p.name && p.main).length;
    const missing = groupOrder.party_size - filled;

    // Send webhook to n8n (server-side)
    const webhookUrl = Deno.env.get('N8N_WEBHOOK_ORDER_UPDATED_URL');
    
    if (webhookUrl) {
      try {
        const webhookPayload = {
          group_token: token,
          status: groupOrder.status,
          party_size: groupOrder.party_size,
          reservation_time: groupOrder.reservation_time,
          lock_time: groupOrder.lock_time,
          progress: {
            filled,
            missing,
            percentage: Math.round((filled / groupOrder.party_size) * 100)
          },
          person_index: personIndex,
          person: {
            name: updatedPerson.name,
            email: updatedPerson.email,
            main: updatedPerson.main,
            doneness: updatedPerson.doneness,
            starter: updatedPerson.starter,
            sides: updatedPerson.sides,
            sauce: updatedPerson.sauce,
            dessert: updatedPerson.dessert,
            diet_flags: updatedPerson.diet_flags,
            allergies_text: updatedPerson.allergies_text,
            notes: updatedPerson.notes
          },
          updated_at: new Date().toISOString()
        };

        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(webhookPayload)
        });
      } catch (webhookError) {
        console.error('Failed to send webhook to n8n:', webhookError);
        // Log webhook failure but don't block the save
        await base44.asServiceRole.entities.audit_log.create({
          group_order_id: groupOrder.id,
          person_index: personIndex,
          action: 'UPDATE',
          payload_before: { webhook_error: 'Failed to send' },
          payload_after: { error: webhookError.message },
          timestamp: new Date().toISOString()
        });
      }
    }

    // Return success response
    return Response.json({
      success: true,
      person: updatedPerson,
      progress: {
        filled,
        missing,
        percentage: Math.round((filled / groupOrder.party_size) * 100)
      }
    });

  } catch (error) {
    console.error('Error updating person:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
});