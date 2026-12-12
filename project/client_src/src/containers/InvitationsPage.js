import { EmptyInvitesIllustration } from '../assets/Illustrations';
import React, { Component } from 'react';
import { Card, Grid, Button, Label, Image, Icon, Modal } from 'semantic-ui-react';
import ModalAnswerInvite from '../components/modals/ModalAnswerInvite';
import ModalCancelInvite from '../components/modals/ModalCancelInvite';
import ModalDelete from '../components/modals/ModalDelete';
import axiosInstance from '../lib/axiosInstance';

class InvitationsPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      sentInvites: [],
      receivedInvites: [],
      userId: this.props.userId,
      udId: this.props.udId,
      basicInfo: this.props.basicInfo,
      ratings: this.props.ratings,
      ratingsLoaded: this.props.ratingsLoaded,
      selectedInvite: null,
      openAnswerModal: false,
      openCancelModal: false,
      acceptingInviteId: null,
      statusFilter: 'All',  // Track which invite is being accepted to disable button
    };
  }

  loadInvites() {
    var udId = this.props.udId;
    if (!udId) return;
    axiosInstance.get('/invites?filter={"where":{"fromUdId":"' + udId + '"}}')
      .then((response) => {
        this.setState({ sentInvites: response.data || [] });
      })
      .catch((error) => console.log('Cannot get sent invites: ', error.response));

    axiosInstance.get('/invites?filter={"where":{"toUdId":"' + udId + '"}}')
      .then((response) => {
        this.setState({ receivedInvites: response.data || [] });
      })
      .catch((error) => console.log('Cannot get received invites: ', error.response));
  }

  componentDidMount() {
    this.loadInvites();
  }

  componentDidUpdate(prevProps) {
    if (this.props.udId && this.props.udId !== prevProps.udId) {
      this.loadInvites();
    }
  }

  openAnswerModal = (invite) => {
    this.setState({ selectedInvite: invite, openAnswerModal: true });
  };

  closeAnswerModal = () => {
    this.setState({ selectedInvite: null, openAnswerModal: false });
  };

  openCancelModal = (invite) => {
    this.setState({ selectedInvite: invite, openCancelModal: true });
  };

  closeCancelModal = () => {
    this.setState({ selectedInvite: null, openCancelModal: false });
  };

  acceptInvite = (invite) => {
    console.log('Accepting invite:', invite);
    var payload = { status: 'Accepted' };
    axiosInstance.patch('/invites/' + invite.id, payload)
      .then(() => {
        // Create member record so user joins the group
        var memberPayload = {
          groupId: invite.groupId,
          userdetailId: this.props.udId,
          username: (this.props.basicInfo && this.props.basicInfo.username) || '',
          role: 'Member',
          rLock: false
        };
        console.log('Creating member with payload:', memberPayload);
        axiosInstance.post('/members', memberPayload)
          .then((response) => {
            console.log('Member created:', response.data);
            var newReceived = this.state.receivedInvites.map(inv => 
              inv.id === invite.id ? { ...inv, status: 'Accepted' } : inv
            );
            this.setState({ receivedInvites: newReceived, openAnswerModal: false });
          })
          .catch((error) => {
            console.error('Cannot add member: ', error.response ? error.response.data : error);
            alert('Failed to join group: ' + (error.response ? (error.response.data.error && error.response.data.error.message) || error.message : error.message));
          });
      })
      .catch((error) => {
        console.error('Cannot accept invite: ', error.response ? error.response.data : error);
        alert('Failed to accept invitation: ' + (error.response ? (error.response.data.error && error.response.data.error.message) || error.message : error.message));
      });
  };

  declineInvite = (invite) => {
    var payload = { status: 'Declined' };
    axiosInstance.patch('/invites/' + invite.id, payload)
      .then(() => {
        var newReceived = this.state.receivedInvites.map(inv => 
          inv.id === invite.id ? { ...inv, status: 'Declined' } : inv
        );
        this.setState({ receivedInvites: newReceived, openAnswerModal: false });
      })
      .catch((error) => console.log('Cannot decline invite: ', error.response));
  };

  cancelInvite = (id) => {
    axiosInstance.delete('/invites/' + id)
      .then(() => {
        var newSent = this.state.sentInvites.filter(inv => inv.id !== id);
        this.setState({ sentInvites: newSent, openCancelModal: false });
      })
      .catch((error) => console.log('Cannot cancel invite: ', error.response));
  };

  addMember = (groupId, userdetailId) => {
    var payload = { groupId: groupId, userdetailId: userdetailId };
    axiosInstance.post('/members', payload)
      .then(() => console.log('Member added'))
      .catch((error) => console.log('Cannot add member: ', error.response));
  };

  render() {
    var statusFilter = this.state.statusFilter || 'All';
    var matchStatus = function(inv) {
      if (statusFilter === 'All') return true;
      return inv.status && inv.status.toLowerCase() === statusFilter.toLowerCase();
    };
    var filteredSent = this.state.sentInvites.filter(matchStatus);
    var filteredReceived = this.state.receivedInvites.filter(matchStatus);
    var statuses = ['All', 'Pending', 'Accepted', 'Declined'];

    return (
      <div>
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <Button.Group size='small'>
                {statuses.map((st) => (
                  <Button
                    key={st}
                    basic={statusFilter !== st}
                    color={
                      st === 'Accepted' ? 'green' :
                      st === 'Declined' ? 'red' :
                      st === 'Pending' ? 'yellow' : 'blue'
                    }
                    onClick={() => this.setState({ statusFilter: st })}
                  >
                    {st}
                  </Button>
                ))}
              </Button.Group>
            </Grid.Column>
          </Grid.Row>
          <Grid.Row>
            <Grid.Column width={8}>
              <h3>Sent Invitations</h3>
              {filteredSent.length === 0 ? <EmptyInvitesIllustration label='No sent invitations in this category' /> : filteredSent.map((invite) => (
                <Card key={invite.id}>
                  <Card.Content>
                    <Card.Header>Invitation to {invite.toName || invite.toUdId}</Card.Header>
                    <Card.Meta>Group: {invite.groupName} | Course: {invite.course}</Card.Meta>
                    <Card.Description>Status: {invite.status}</Card.Description>
                    {invite.status && invite.status.toLowerCase() === 'pending' && (
                      <Button basic color='red' onClick={() => this.openCancelModal(invite)}>
                        <Icon name='close' /> Cancel
                      </Button>
                    )}
                  </Card.Content>
                </Card>
              ))}
            </Grid.Column>
            <Grid.Column width={8}>
              <h3>Received Invitations</h3>
              {filteredReceived.length === 0 ? <EmptyInvitesIllustration label='No received invitations in this category' /> : filteredReceived.map((invite) => (
                <Card key={invite.id}>
                  <Card.Content>
                    <Card.Header>Invitation from {invite.fromName || invite.fromUdId}</Card.Header>
                    <Card.Meta>Group: {invite.groupName} | Course: {invite.course}</Card.Meta>
                    <Card.Description>Status: {invite.status}</Card.Description>
                    {invite.status && invite.status.toLowerCase() === 'pending' && (
                      <div>
                        <Button
                          basic
                          color='green'
                          onClick={() => this.acceptInvite(invite)}
                          disabled={this.state.acceptingInviteId === invite.id}
                          loading={this.state.acceptingInviteId === invite.id}
                        >
                          <Icon name='checkmark' /> Accept
                        </Button>
                        <Button basic color='red' onClick={() => this.declineInvite(invite)}>
                          <Icon name='close' /> Decline
                        </Button>
                      </div>
                    )}
                  </Card.Content>
                </Card>
              ))}
            </Grid.Column>
          </Grid.Row>
        </Grid>

        <ModalAnswerInvite
          open={this.state.openAnswerModal}
          onClose={this.closeAnswerModal}
          invite={this.state.selectedInvite}
          onAccept={this.acceptInvite}
          onDecline={this.declineInvite}
        />
        <ModalCancelInvite
          open={this.state.openCancelModal}
          onClose={this.closeCancelModal}
          invite={this.state.selectedInvite}
          onCancel={this.cancelInvite}
        />
      </div>
    );
  }
}

export default InvitationsPage;
