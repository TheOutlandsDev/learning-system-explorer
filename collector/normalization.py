"""Portable status classifiers from the System Atlas collector."""


def observation(source, state, label, tone, detail):
    return {'source': source, 'state': state, 'label': label, 'tone': tone,
            'detail': detail[:300]}


def classify_container(row):
    if row is None:
        return observation('docker', 'removed', 'Not listed', 'neutral', 'This exact container ID is absent from the current engine list; its inventory record is retained.')
    state, health = row.get('state'), row.get('health')
    if state == 'running' and health in ('healthy', 'unhealthy', 'starting'):
        return observation('docker', health, health.capitalize(), 'good' if health == 'healthy' else 'bad' if health == 'unhealthy' else 'warn', 'Docker healthcheck: ' + health + '. This is the configured check, not full application acceptance.')
    tone = 'good' if state == 'running' else 'bad' if state == 'dead' else 'warn' if state == 'restarting' else 'neutral'
    return observation('docker', state if state in ('running', 'paused', 'restarting', 'dead', 'exited', 'created', 'removing') else 'unknown',
                       'Stopped' if state == 'exited' else str(state or 'Unknown').capitalize(), tone,
                       'Docker state: ' + str(state) + '; no successful application healthcheck is inferred.')


def classify_unit(row):
    if row and row.get('SubState') == 'template':
        return observation('systemd', 'unknown', 'Template', 'neutral', 'This is a service template, not a running instance.')
    if not row or row.get('LoadState') == 'not-found':
        return observation('systemd', 'unknown', 'Not loaded', 'neutral', 'The unit is not loaded/found in the current service manager query.')
    active, sub = row.get('ActiveState'), row.get('SubState')
    label = 'Running' if active == 'active' and sub == 'running' else 'Active (exited)' if active == 'active' and sub == 'exited' else str(active or 'Unknown').capitalize()
    tone = 'bad' if active == 'failed' else 'good' if active == 'active' and sub == 'running' else 'neutral'
    return observation('systemd', active if active in ('active', 'inactive', 'failed', 'activating', 'deactivating', 'reloading') else 'unknown', label, tone,
                       'systemd: ' + str(active) + '/' + str(sub) + '. Inactive or oneshot units are not automatically failures.')
