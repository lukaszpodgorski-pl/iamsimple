import { useState } from 'react'
import { useSettingsStore } from '../../store/settingsStore'
import { MCPServerConfig } from '../../types/mcp'
import { Plus, Trash2, Edit2, Power, PowerOff, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function MCPTab() {
  const { t } = useTranslation()
  const {
    mcpEnabled,
    mcpServers,
    mcpServerStatuses,
    enableMCPTools,
    mcpToolsMaxCalls,
    mcpToolsShowInMessages,
    setMcpEnabled,
    setEnableMCPTools,
    setMcpToolsMaxCalls,
    setMcpToolsShowInMessages,
    addMcpServer,
    updateMcpServer,
    deleteMcpServer,
    connectMcpServer,
    disconnectMcpServer,
    refreshMcpServerStatuses
  } = useSettingsStore()

  const [isAddingServer, setIsAddingServer] = useState(false)
  const [editingServerId, setEditingServerId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<MCPServerConfig>>({
    name: '',
    command: '',
    args: [],
    env: {},
    enabled: true,
    description: ''
  })
  const [argsInput, setArgsInput] = useState('')
  const [envInput, setEnvInput] = useState('')

  const resetForm = () => {
    setFormData({
      name: '',
      command: '',
      args: [],
      env: {},
      enabled: true,
      description: ''
    })
    setArgsInput('')
    setEnvInput('')
    setIsAddingServer(false)
    setEditingServerId(null)
  }

  const handleSaveServer = () => {
    if (!formData.name || !formData.command) {
      alert('Name and command are required')
      return
    }

    // Parse args from input
    const args = argsInput
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)

    // Parse env from input
    const env: Record<string, string> = {}
    envInput
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .forEach(line => {
        const [key, ...valueParts] = line.split('=')
        if (key) {
          env[key.trim()] = valueParts.join('=').trim()
        }
      })

    const server: MCPServerConfig = {
      id: editingServerId || `mcp-${Date.now()}`,
      name: formData.name!,
      command: formData.command!,
      args,
      env: Object.keys(env).length > 0 ? env : undefined,
      enabled: formData.enabled ?? true,
      description: formData.description
    }

    if (editingServerId) {
      updateMcpServer(editingServerId, server)
    } else {
      addMcpServer(server)
    }

    resetForm()
  }

  const handleEditServer = (server: MCPServerConfig) => {
    setFormData(server)
    setArgsInput(server.args.join('\n'))
    setEnvInput(
      server.env
        ? Object.entries(server.env)
            .map(([key, value]) => `${key}=${value}`)
            .join('\n')
        : ''
    )
    setEditingServerId(server.id)
    setIsAddingServer(true)
  }

  const handleToggleConnection = async (serverId: string) => {
    const status = mcpServerStatuses.find(s => s.id === serverId)
    if (status?.connected) {
      await disconnectMcpServer(serverId)
    } else {
      await connectMcpServer(serverId)
    }
    refreshMcpServerStatuses()
  }

  const getServerStatus = (serverId: string) => {
    return mcpServerStatuses.find(s => s.id === serverId)
  }

  const renderStatusIcon = (serverId: string) => {
    const status = getServerStatus(serverId)
    if (!status) {
      return <AlertCircle className="w-4 h-4 text-gray-400" />
    }
    if (status.connected) {
      return <CheckCircle className="w-4 h-4 text-green-500" />
    }
    if (status.error) {
      return <XCircle className="w-4 h-4 text-red-500" />
    }
    return <AlertCircle className="w-4 h-4 text-yellow-500" />
  }

  return (
    <div className="space-y-6">
      {/* MCP Enable/Disable */}
      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div>
          <h3 className="font-medium text-gray-900 dark:text-gray-100">
            {t('settings.mcp.enable', 'Enable MCP Servers')}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {t('settings.mcp.enableDescription', 'Connect to Model Context Protocol servers for enhanced capabilities')}
          </p>
        </div>
        <button
          onClick={() => setMcpEnabled(!mcpEnabled)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            mcpEnabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              mcpEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* MCP Tools Integration */}
      {mcpEnabled && (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-4">
          <h3 className="font-medium text-gray-900 dark:text-gray-100">
            {t('settings.mcp.toolsIntegration', 'Tools Integration')}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t('settings.mcp.toolsIntegrationDescription', 'Allow AI to automatically use MCP tools during conversations')}
          </p>

          {/* Enable MCP Tools Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('settings.mcp.enableTools', 'Enable MCP Tools in Chat')}
              </label>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {t('settings.mcp.enableToolsHelp', 'AI can call tools automatically when needed')}
              </p>
            </div>
            <button
              onClick={() => setEnableMCPTools(!enableMCPTools)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                enableMCPTools ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  enableMCPTools ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Max Tool Calls */}
          {enableMCPTools && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('settings.mcp.maxToolCalls', 'Maximum Tool Calls per Response')}
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={mcpToolsMaxCalls}
                  onChange={(e) => setMcpToolsMaxCalls(parseInt(e.target.value) || 1)}
                  className="w-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {t('settings.mcp.maxToolCallsHelp', 'Limit how many tools AI can use in one response')}
                </p>
              </div>

              {/* Show Tool Calls in Messages */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="show-tool-calls"
                  checked={mcpToolsShowInMessages}
                  onChange={(e) => setMcpToolsShowInMessages(e.target.checked)}
                  className="rounded border-gray-300 dark:border-gray-600"
                />
                <label htmlFor="show-tool-calls" className="text-sm text-gray-700 dark:text-gray-300">
                  {t('settings.mcp.showToolCalls', 'Show tool calls in chat messages')}
                </label>
              </div>
            </>
          )}
        </div>
      )}

      {/* Server List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
            {t('settings.mcp.servers', 'MCP Servers')}
          </h3>
          <button
            onClick={() => setIsAddingServer(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            {t('settings.mcp.addServer', 'Add Server')}
          </button>
        </div>

        <div className="space-y-3">
          {mcpServers.map(server => {
            const status = getServerStatus(server.id)
            return (
              <div
                key={server.id}
                className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {renderStatusIcon(server.id)}
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">
                        {server.name}
                      </h4>
                    </div>
                    {server.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {server.description}
                      </p>
                    )}
                    <div className="text-xs text-gray-500 dark:text-gray-500 mt-2 font-mono">
                      {server.command} {server.args.join(' ')}
                    </div>
                    {status && (
                      <div className="mt-2 text-sm">
                        {status.connected && (
                          <div className="text-green-600 dark:text-green-400">
                            ✓ Connected • {status.tools.length} tools • {status.resources.length} resources
                          </div>
                        )}
                        {status.error && (
                          <div className="text-red-600 dark:text-red-400">
                            ✗ Error: {status.error}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleConnection(server.id)}
                      disabled={!mcpEnabled || !server.enabled}
                      className={`p-2 rounded-lg transition-colors ${
                        status?.connected
                          ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                          : 'text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                      title={status?.connected ? 'Disconnect' : 'Connect'}
                    >
                      {status?.connected ? (
                        <PowerOff className="w-4 h-4" />
                      ) : (
                        <Power className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleEditServer(server)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete server "${server.name}"?`)) {
                          deleteMcpServer(server.id)
                        }
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}

          {mcpServers.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {t('settings.mcp.noServers', 'No MCP servers configured')}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Server Form */}
      {isAddingServer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              {editingServerId ? t('settings.mcp.editServer', 'Edit Server') : t('settings.mcp.addNewServer', 'Add New Server')}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('settings.mcp.serverName', 'Server Name')} *
                </label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="My MCP Server"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('settings.mcp.description', 'Description')}
                </label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="Server description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('settings.mcp.command', 'Command')} *
                </label>
                <input
                  type="text"
                  value={formData.command || ''}
                  onChange={e => setFormData({ ...formData, command: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-mono text-sm"
                  placeholder="python or node"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('settings.mcp.arguments', 'Arguments')} ({t('settings.mcp.onePerLine', 'one per line')})
                </label>
                <textarea
                  value={argsInput}
                  onChange={e => setArgsInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-mono text-sm"
                  rows={4}
                  placeholder="server.py&#10;--port&#10;8080"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('settings.mcp.environment', 'Environment Variables')} ({t('settings.mcp.keyValue', 'KEY=value format')})
                </label>
                <textarea
                  value={envInput}
                  onChange={e => setEnvInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-mono text-sm"
                  rows={4}
                  placeholder="API_KEY=your-key&#10;DEBUG=true"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="server-enabled"
                  checked={formData.enabled ?? true}
                  onChange={e => setFormData({ ...formData, enabled: e.target.checked })}
                  className="rounded border-gray-300 dark:border-gray-600"
                />
                <label htmlFor="server-enabled" className="text-sm text-gray-700 dark:text-gray-300">
                  {t('settings.mcp.enableServer', 'Enable server')}
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSaveServer}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingServerId ? t('common.save', 'Save') : t('common.add', 'Add')}
              </button>
              <button
                onClick={resetForm}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                {t('common.cancel', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}