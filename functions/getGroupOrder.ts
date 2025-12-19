import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

// Menu configuration
const MENU_CONFIG = {
  "EG-GROUPMENU-V1": {
    sections: [
      {
        key: "starter",
        label: "Voorgerecht",
        required: false,
        options: [
          { id: "none", label: "Geen voorgerecht" },
          { id: "carpaccio", label: "Carpaccio van rund" },
          { id: "burrata", label: "Burrata met tomaat" },
          { id: "soup", label: "Soep van de dag" },
          { id: "salad", label: "Gemengde salade" }
        ]
      },
      {
        key: "main",
        label: "Hoofdgerecht",
        required: true,
        options: [
          { id: "ribeye_300", label: "Ribeye 300g", needsDoneness: true },
          { id: "ribeye_400", label: "Ribeye 400g", needsDoneness: true },
          { id: "tenderloin_200", label: "Ossenhaas 200g", needsDoneness: true },
          { id: "entrecote_300", label: "Entrecote 300g", needsDoneness: true },
          { id: "salmon", label: "Gegrilde zalm", needsDoneness: false },
          { id: "chicken", label: "Gegrilde kip", needsDoneness: false },
          { id: "vegetarian", label: "Vegetarisch gerecht van de dag", needsDoneness: false }
        ]
      },
      {
        key: "doneness",
        label: "Bereidingswijze",
        required: true,
        requiredIf: "main.needsDoneness",
        options: [
          { id: "rare", label: "Rare (rood)" },
          { id: "medium_rare", label: "Medium rare (rosé)" },
          { id: "medium", label: "Medium" },
          { id: "medium_well", label: "Medium well" },
          { id: "well_done", label: "Well done (doorbakken)" }
        ]
      },
      {
        key: "sides",
        label: "Bijgerechten",
        required: false,
        max: 2,
        options: [
          { id: "fries", label: "Frieten" },
          { id: "baked_potato", label: "Gepofte aardappel" },
          { id: "vegetables", label: "Gegrilde groenten" },
          { id: "salad", label: "Salade" },
          { id: "rice", label: "Rijst" },
          { id: "mashed", label: "Puree" }
        ]
      },
      {
        key: "sauce",
        label: "Saus",
        required: false,
        options: [
          { id: "none", label: "Geen saus" },
          { id: "pepper", label: "Pepersaus" },
          { id: "mushroom", label: "Champignonsaus" },
          { id: "bearnaise", label: "Béarnaisesaus" },
          { id: "garlic", label: "Knoflooksaus" },
          { id: "chimichurri", label: "Chimichurri" }
        ]
      },
      {
        key: "dessert",
        label: "Nagerecht",
        required: false,
        options: [
          { id: "none", label: "Geen nagerecht" },
          { id: "tiramisu", label: "Tiramisu" },
          { id: "ice_cream", label: "Huisgemaakt ijs" },
          { id: "creme_brulee", label: "Crème brûlée" },
          { id: "chocolate_cake", label: "Chocoladetaart" },
          { id: "cheese_plate", label: "Kaasbord" }
        ]
      }
    ]
  }
};

Deno.serve(async (req) => {
  try {
    // Parse request body to get token
    const body = await req.json();
    const token = body.group_token || body.token;

    if (!token) {
      return Response.json(
        { ok: false, message: 'Group token is required' },
        { status: 400 }
      );
    }

    // Initialize Base44 client (no auth needed - public endpoint)
    const base44 = createClientFromRequest(req);

    // Load group order
    const groupOrders = await base44.asServiceRole.entities.group_orders.filter({
      group_token: token
    });

    if (!groupOrders || groupOrders.length === 0) {
      return Response.json(
        { ok: false, message: 'Groepsbestelling niet gevonden' },
        { status: 404 }
      );
    }

    const groupOrder = groupOrders[0];

    // Check if should be locked
    const now = new Date();
    const lockTime = new Date(groupOrder.lock_time);
    const shouldLock = now >= lockTime && groupOrder.status !== 'LOCKED';

    if (shouldLock) {
      // Update status to LOCKED
      await base44.asServiceRole.entities.group_orders.update(groupOrder.id, {
        status: 'LOCKED'
      });
      
      // Create audit log
      await base44.asServiceRole.entities.audit_log.create({
        group_order_id: groupOrder.id,
        person_index: null,
        action: 'LOCK',
        payload_before: { status: 'OPEN' },
        payload_after: { status: 'LOCKED' },
        timestamp: new Date().toISOString()
      });

      groupOrder.status = 'LOCKED';
    }

    // Load people
    const people = await base44.asServiceRole.entities.group_order_people.filter(
      { group_order_id: groupOrder.id },
      'person_index'
    );

    // Calculate progress
    const filled = people.filter(p => p.name && p.main).length;
    const missing = groupOrder.party_size - filled;

    // Get menu config
    const menu = MENU_CONFIG[groupOrder.menu_version] || MENU_CONFIG["EG-GROUPMENU-V1"];

    // Return data
    return Response.json({
      ok: true,
      status: groupOrder.status,
      group: {
        id: groupOrder.id,
        group_token: groupOrder.group_token,
        status: groupOrder.status,
        party_size: groupOrder.party_size,
        reservation_time: groupOrder.reservation_time,
        lock_time: groupOrder.lock_time,
        restaurant_name: groupOrder.restaurant_name,
        menu_version: groupOrder.menu_version
      },
      counts: {
        filled,
        missing,
        percentage: Math.round((filled / groupOrder.party_size) * 100)
      },
      people,
      menu
    });

  } catch (error) {
    console.error('Error loading group order:', error);
    return Response.json(
      { ok: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
});