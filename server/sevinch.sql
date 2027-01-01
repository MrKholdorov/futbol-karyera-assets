insert into fk.coin_item(item, price, grp, pos) values ('s:polvon', 250, 's', 0), ('s:dutor', 300, 's', 1) on conflict (item) do nothing;
